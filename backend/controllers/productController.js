import mongoose from 'mongoose';
import { parse } from 'csv-parse/sync';
import Product, { CATEGORIES, SIZES, MAX_EXTRA_IMAGES, makeNameKey } from '../models/Product.js';
import { uploadBuffer, deleteImage } from '../config/cloudinary.js';
import {
  normalizeKey, parsePrice, parseSize, parseStock, parseVariants, normalizeCategory,
} from '../utils/parsers.js';

const audit = (admin, action, id) =>
  console.log(`[AUDIT] ${new Date().toISOString()} admin=${admin.username} ação=${action} produto=${id}`);

// Whitelist de campos (evita mass assignment)
function pickFields(body) {
  const data = {};
  if (body.name !== undefined) data.name = String(body.name).trim();
  if (body.description !== undefined) data.description = String(body.description).trim();
  if (body.category !== undefined) data.category = String(body.category);
  if (body.price !== undefined) data.price = parsePrice(body.price);
  if (body.variants !== undefined) data.variants = parseVariants(body.variants);
  if (body.active !== undefined) data.active = body.active === true || body.active === 'true';
  return data;
}

const checkId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw Object.assign(new Error('ID inválido'), { status: 400 });
};

const errText = (err) =>
  err.errors ? Object.values(err.errors).map((e) => e.message).join('; ') : err.message;

const badRequest = (msg) => Object.assign(new Error(msg), { status: 400 });

// '["id1","id2"]' ou array  ->  ['id1','id2']
function parseIdList(value) {
  if (Array.isArray(value)) return value.map(String);
  try {
    const list = JSON.parse(value);
    return Array.isArray(list) ? list.map(String) : [];
  } catch {
    return [];
  }
}

// Envia as fotos adicionais em paralelo. Se alguma falhar, apaga as que já subiram.
async function uploadExtras(files = []) {
  const results = await Promise.allSettled(files.map((f) => uploadBuffer(f.buffer)));
  const done = results
    .filter((r) => r.status === 'fulfilled')
    .map((r) => ({ url: r.value.secure_url, publicId: r.value.public_id }));
  if (done.length !== files.length) {
    await Promise.all(done.map((d) => deleteImage(d.publicId)));
    throw badRequest('Não foi possível enviar todas as fotos. Tente novamente.');
  }
  return done;
}

// PÚBLICO: só peças ativas, com foto e com pelo menos uma unidade em estoque
export async function listPublic(req, res) {
  const filter = { active: true, imageUrl: { $ne: '' } };
  if (CATEGORIES.includes(req.query.category)) filter.category = req.query.category;

  const inStock = { stock: { $gt: 0 } };
  if (SIZES.includes(req.query.size)) inStock.size = req.query.size;
  filter.variants = { $elemMatch: inStock };

  const products = await Product.find(filter)
    .sort({ createdAt: -1 })
    .select('-imagePublicId -extraImages.publicId -nameKey -createdBy -updatedBy -__v')
    .lean();
  res.json(products);
}

// ADMIN: todas (inclusive ocultas, sem foto e sem estoque), com auditoria
export async function listAdmin(req, res) {
  const products = await Product.find().sort({ createdAt: -1 }).select('-__v -nameKey').lean();
  res.json(products);
}

export async function createProduct(req, res) {
  const mainFile = req.files?.image?.[0];
  const extraFiles = req.files?.extraImages || [];

  const product = new Product({
    ...pickFields(req.body),
    createdBy: req.admin.username,
    updatedBy: req.admin.username,
  });
  await product.validate(); // valida antes de enviar as imagens

  let mainUp = null;
  try {
    if (mainFile) {
      mainUp = await uploadBuffer(mainFile.buffer);
      product.imageUrl = mainUp.secure_url;
      product.imagePublicId = mainUp.public_id;
    }
    if (extraFiles.length) product.extraImages = await uploadExtras(extraFiles);
    await product.save();
  } catch (err) {
    if (mainUp) await deleteImage(mainUp.public_id); // não deixa foto órfã no Cloudinary
    throw err;
  }
  audit(req.admin, 'CRIAR', product.id);
  res.status(201).json(product);
}

export async function updateProduct(req, res) {
  checkId(req.params.id);
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Produto não encontrado' });

  const mainFile = req.files?.image?.[0];
  const extraFiles = req.files?.extraImages || [];
  const removeIds = parseIdList(req.body.removeExtraIds);

  product.set(pickFields(req.body));
  product.updatedBy = req.admin.username;

  // fotos adicionais: tira as marcadas para remover e confere o limite antes de enviar qualquer coisa
  const removed = product.extraImages.filter((e) => removeIds.includes(e.publicId));
  const kept = product.extraImages.filter((e) => !removeIds.includes(e.publicId));
  if (kept.length + extraFiles.length > MAX_EXTRA_IMAGES) {
    throw badRequest(`Máximo de ${MAX_EXTRA_IMAGES} fotos adicionais por peça.`);
  }
  product.extraImages = kept;
  await product.validate();

  const oldMainId = mainFile ? product.imagePublicId : '';
  let mainUp = null;
  try {
    if (mainFile) {
      mainUp = await uploadBuffer(mainFile.buffer);
      product.imageUrl = mainUp.secure_url;
      product.imagePublicId = mainUp.public_id;
    }
    if (extraFiles.length) product.extraImages.push(...(await uploadExtras(extraFiles)));
    await product.save();
  } catch (err) {
    if (mainUp) await deleteImage(mainUp.public_id);
    throw err;
  }

  // só apaga as antigas no Cloudinary depois de salvar com sucesso
  await Promise.all([oldMainId, ...removed.map((e) => e.publicId)].map((id) => deleteImage(id)));
  audit(req.admin, 'ATUALIZAR', product.id);
  res.json(product);
}

export async function deleteProduct(req, res) {
  checkId(req.params.id);
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Produto não encontrado' });
  await Promise.all([product.imagePublicId, ...product.extraImages.map((e) => e.publicId)].map((id) => deleteImage(id)));
  audit(req.admin, 'EXCLUIR', product.id);
  res.json({ message: 'Produto excluído' });
}

// ---------- Importação em lote (CSV do Google Planilhas) ----------
// Uma linha por cor + tamanho. Colunas: nome, categoria, preco, cor, tamanho, quantidade (+ descricao opcional)
// Linhas com o mesmo nome viram UMA peça com várias variantes.
// Se a peça já existe (mesmo nome), o estoque dela é substituído pelo da planilha. Não duplica.
const FIELD_KEYS = {
  nome: ['nome', 'nome da peca', 'produto'],
  descricao: ['descricao'],
  categoria: ['categoria'],
  preco: ['preco', 'valor'],
  cor: ['cor'],
  tamanho: ['tamanho', 'tam'],
  quantidade: ['quantidade', 'qtd', 'estoque'],
};
// cor e tamanho são opcionais: sem cor vira "Padrão" e sem tamanho vira "U" (único), como em gel ou vibrador
const REQUIRED = ['nome', 'categoria', 'preco', 'quantidade'];

const pick = (row, field) => {
  for (const k of FIELD_KEYS[field]) {
    if (row[k] !== undefined && String(row[k]).trim() !== '') return String(row[k]).trim();
  }
  return '';
};

// preço mais frequente entre as linhas da peça (empate: o maior)
function mostFrequent(list) {
  const count = new Map();
  list.forEach((p) => count.set(p, (count.get(p) || 0) + 1));
  return [...count.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0];
}

export async function importCsv(req, res) {
  if (!req.file) return res.status(400).json({ message: 'Envie um arquivo .csv' });

  const text = req.file.buffer.toString('utf8');
  const header = text.split(/\r?\n/)[0] || '';
  const delimiter = (header.match(/;/g) || []).length > (header.match(/,/g) || []).length ? ';' : ',';

  let rows;
  try {
    rows = parse(text, {
      columns: (h) => h.map(normalizeKey),
      bom: true,
      delimiter,
      skip_empty_lines: true,
      skip_records_with_empty_values: true, // ignora linhas como ",,,,,"
      trim: true,
      relax_column_count: true,
      info: true, // traz o número da linha de cada registro
    });
  } catch {
    return res.status(400).json({ message: 'Não foi possível ler o CSV. Confira o formato.' });
  }
  if (rows.length === 0) return res.status(400).json({ message: 'O CSV está vazio.' });
  if (rows.length > 1000) return res.status(400).json({ message: 'Máximo de 1000 linhas por importação.' });

  const headers = Object.keys(rows[0].record);
  const missing = REQUIRED.filter((f) => !FIELD_KEYS[f].some((k) => headers.includes(k)));
  if (missing.length) {
    return res.status(400).json({ message: `Faltam colunas no CSV: ${missing.join(', ')}.` });
  }

  const groups = new Map();
  const errors = [];

  rows.forEach(({ record: row, info }) => {
    const line = info.lines; // linha real na planilha (a 1 é o cabeçalho)
    const name = pick(row, 'nome').replace(/\s+/g, ' ');
    const category = normalizeCategory(pick(row, 'categoria'));
    const price = parsePrice(pick(row, 'preco'));
    const color = pick(row, 'cor').replace(/\s+/g, ' ') || 'Padrão';
    const rawSize = pick(row, 'tamanho');
    const size = rawSize ? parseSize(rawSize) : 'U';
    const stock = parseStock(pick(row, 'quantidade'));

    const problems = [];
    if (!name) problems.push('nome vazio');
    if (!category) problems.push(`categoria inválida ("${pick(row, 'categoria')}")`);
    if (!Number.isFinite(price) || price < 0) problems.push('preço inválido');
    if (!size) problems.push(`tamanho inválido ("${pick(row, 'tamanho')}")`);
    if (Number.isNaN(stock)) problems.push('quantidade inválida');
    if (problems.length) {
      errors.push({ line, message: problems.join('; ') });
      return;
    }

    const key = makeNameKey(name);
    if (!groups.has(key)) {
      groups.set(key, { name, description: '', category, prices: [], variants: new Map() });
    }
    const g = groups.get(key);
    if (!g.description) g.description = pick(row, 'descricao');
    g.prices.push(price);

    const vKey = `${makeNameKey(color)}|${size}`;
    const existing = g.variants.get(vKey);
    if (existing) existing.stock += stock; // mesma cor e tamanho repetidos: soma
    else g.variants.set(vKey, { color, size, stock });
  });

  let created = 0;
  let updated = 0;
  for (const [key, g] of groups) {
    const variants = [...g.variants.values()];
    const price = mostFrequent(g.prices);
    try {
      let product = await Product.findOne({ nameKey: key });
      if (product) {
        product.category = g.category;
        product.price = price;
        product.variants = variants;
        if (!product.description && g.description) product.description = g.description;
        product.updatedBy = req.admin.username;
        await product.save();
        updated += 1;
      } else {
        product = new Product({
          name: g.name,
          description: g.description,
          category: g.category,
          price,
          variants,
          imageUrl: '', // foto pendente
          active: true,
          createdBy: req.admin.username,
          updatedBy: req.admin.username,
        });
        await product.save();
        created += 1;
      }
    } catch (err) {
      errors.push({ line: '—', message: `${g.name}: ${errText(err)}` });
    }
  }

  console.log(
    `[AUDIT] ${new Date().toISOString()} admin=${req.admin.username} ação=IMPORTAR_CSV criadas=${created} atualizadas=${updated} erros=${errors.length}`
  );
  res.status(created || updated ? 201 : 400).json({ created, updated, errors });
}
