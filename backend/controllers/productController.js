import mongoose from 'mongoose';
import { parse } from 'csv-parse/sync';
import Product, { CATEGORIES, SIZES } from '../models/Product.js';
import { uploadBuffer, deleteImage } from '../config/cloudinary.js';
import { normalizeKey, parsePrice, parseSizes, normalizeCategory } from '../utils/parsers.js';

const audit = (admin, action, id) =>
  console.log(`[AUDIT] ${new Date().toISOString()} admin=${admin.username} ação=${action} produto=${id}`);

// Whitelist de campos (evita mass assignment)
function pickFields(body) {
  const data = {};
  if (body.name !== undefined) data.name = String(body.name).trim();
  if (body.description !== undefined) data.description = String(body.description).trim();
  if (body.category !== undefined) data.category = String(body.category);
  if (body.price !== undefined) data.price = parsePrice(body.price);
  if (body.sizes !== undefined) data.sizes = parseSizes(body.sizes);
  if (body.active !== undefined) data.active = body.active === true || body.active === 'true';
  return data;
}

const checkId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw Object.assign(new Error('ID inválido'), { status: 400 });
};

// PÚBLICO: só produtos ativos e com foto
export async function listPublic(req, res) {
  const filter = { active: true, imageUrl: { $ne: '' } };
  if (CATEGORIES.includes(req.query.category)) filter.category = req.query.category;
  if (SIZES.includes(req.query.size)) filter.sizes = req.query.size;

  const products = await Product.find(filter)
    .sort({ createdAt: -1 })
    .select('-imagePublicId -createdBy -updatedBy -__v')
    .lean();
  res.json(products);
}

// ADMIN: todos (inclusive inativos e sem foto), com auditoria
export async function listAdmin(req, res) {
  const products = await Product.find().sort({ createdAt: -1 }).select('-__v').lean();
  res.json(products);
}

export async function createProduct(req, res) {
  const product = new Product({
    ...pickFields(req.body),
    createdBy: req.admin.username,
    updatedBy: req.admin.username,
  });
  await product.validate(); // valida antes de enviar a imagem

  if (req.file) {
    const up = await uploadBuffer(req.file.buffer);
    product.imageUrl = up.secure_url;
    product.imagePublicId = up.public_id;
  }
  await product.save();
  audit(req.admin, 'CRIAR', product.id);
  res.status(201).json(product);
}

export async function updateProduct(req, res) {
  checkId(req.params.id);
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Produto não encontrado' });

  product.set(pickFields(req.body));
  product.updatedBy = req.admin.username;
  await product.validate();

  let oldPublicId = '';
  if (req.file) {
    const up = await uploadBuffer(req.file.buffer);
    oldPublicId = product.imagePublicId;
    product.imageUrl = up.secure_url;
    product.imagePublicId = up.public_id;
  }
  await product.save();
  await deleteImage(oldPublicId); // só apaga a antiga depois de salvar com sucesso
  audit(req.admin, 'ATUALIZAR', product.id);
  res.json(product);
}

export async function deleteProduct(req, res) {
  checkId(req.params.id);
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Produto não encontrado' });
  await deleteImage(product.imagePublicId);
  audit(req.admin, 'EXCLUIR', product.id);
  res.json({ message: 'Produto excluído' });
}

// Importação em lote via CSV (Google Sheets > Arquivo > Fazer download > .csv)
// Colunas: nome, descricao, categoria, preco, tamanhos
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
      trim: true,
      relax_column_count: true,
    });
  } catch {
    return res.status(400).json({ message: 'Não foi possível ler o CSV. Confira o formato.' });
  }
  if (rows.length === 0) return res.status(400).json({ message: 'O CSV está vazio.' });
  if (rows.length > 500) return res.status(400).json({ message: 'Máximo de 500 linhas por importação.' });

  const get = (row, ...keys) => keys.map((k) => row[k]).find((v) => v !== undefined && v !== '');

  const docs = [];
  const errors = [];
  rows.forEach((row, i) => {
    const doc = new Product({
      name: get(row, 'nome', 'produto') || '',
      description: get(row, 'descricao') || '',
      category: normalizeCategory(get(row, 'categoria')),
      price: parsePrice(get(row, 'preco', 'valor')),
      sizes: parseSizes(get(row, 'tamanhos', 'tamanho')),
      imageUrl: '', // foto pendente
      active: true,
      createdBy: req.admin.username,
      updatedBy: req.admin.username,
    });
    const err = doc.validateSync();
    if (err) {
      errors.push({ line: i + 2, message: Object.values(err.errors).map((e) => e.message).join('; ') });
    } else {
      docs.push(doc);
    }
  });

  if (docs.length) await Product.insertMany(docs);
  console.log(`[AUDIT] ${new Date().toISOString()} admin=${req.admin.username} ação=IMPORTAR_CSV importados=${docs.length} erros=${errors.length}`);
  res.status(errors.length && !docs.length ? 400 : 201).json({ imported: docs.length, errors });
}