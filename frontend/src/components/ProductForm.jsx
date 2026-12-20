import { useState } from 'react';
import api from '../api.js';
import { CATEGORIES, SIZES, sizeLabel, thumb } from '../utils/format.js';

const MAX_EXTRA = 5; // fotos adicionais além da principal
const emptyVariant = (color = '') => ({ color, size: 'M', stock: '1' });

export default function ProductForm({ product, onSaved, onCancel }) {
  const [form, setForm] = useState({
    name: product?.name || '',
    description: product?.description || '',
    category: product?.category || CATEGORIES[0],
    price: product ? String(product.price).replace('.', ',') : '',
    active: product?.active ?? true,
  });
  const [variants, setVariants] = useState(
    product?.variants?.length
      ? product.variants.map((v) => ({ color: v.color, size: v.size, stock: String(v.stock) }))
      : [emptyVariant()]
  );
  const [file, setFile] = useState(null); // foto principal (frente)
  const [existingExtras, setExistingExtras] = useState(product?.extraImages || []); // já salvas
  const [removedIds, setRemovedIds] = useState([]); // ids das salvas que serão apagadas
  const [newExtras, setNewExtras] = useState([]); // arquivos novos
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const setVariant = (i, field, value) =>
    setVariants((list) => list.map((v, idx) => (idx === i ? { ...v, [field]: value } : v)));
  const addVariant = () => setVariants((list) => [...list, emptyVariant(list[list.length - 1]?.color || '')]);
  const removeVariant = (i) => setVariants((list) => list.filter((_, idx) => idx !== i));

  const extraCount = existingExtras.length + newExtras.length;

  const addExtraFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = ''; // permite escolher o mesmo arquivo de novo
    if (!picked.length) return;
    if (extraCount + picked.length > MAX_EXTRA) {
      return setError(`Máximo de ${MAX_EXTRA} fotos adicionais por peça.`);
    }
    setError('');
    setNewExtras((list) => [...list, ...picked]);
  };

  const removeExisting = (img) => {
    setExistingExtras((list) => list.filter((x) => x.publicId !== img.publicId));
    setRemovedIds((ids) => [...ids, img.publicId]);
  };
  const removeNew = (idx) => setNewExtras((list) => list.filter((_, i) => i !== idx));

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    if (!variants.length) return setError('Adicione ao menos uma cor e tamanho.');
    const seen = new Set();
    for (const v of variants) {
      if (!v.color.trim()) return setError('Preencha a cor de todas as linhas.');
      const n = Number(v.stock);
      if (v.stock === '' || !Number.isInteger(n) || n < 0) return setError('A quantidade deve ser um número inteiro (0 ou mais).');
      const k = `${v.color.trim().toLowerCase()}|${v.size}`;
      if (seen.has(k)) return setError(`Cor e tamanho repetidos: ${v.color.trim()} ${sizeLabel(v.size)}.`);
      seen.add(k);
    }

    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('description', form.description);
    fd.append('category', form.category);
    fd.append('price', form.price);
    fd.append('active', form.active);
    fd.append(
      'variants',
      JSON.stringify(variants.map((v) => ({ color: v.color.trim(), size: v.size, stock: Number(v.stock) })))
    );
    if (file) fd.append('image', file);
    newExtras.forEach((f) => fd.append('extraImages', f));
    if (removedIds.length) fd.append('removeExtraIds', JSON.stringify(removedIds));

    setSaving(true);
    try {
      if (product) await api.put(`/products/${product._id}`, fd);
      else await api.post('/products', fd);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao salvar o produto.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="panel form" onSubmit={submit}>
      <h2>{product ? 'Editar peça' : 'Nova peça'}</h2>

      <label>Nome
        <input value={form.name} onChange={set('name')} required maxLength={120} />
      </label>

      <label>Descrição
        <textarea value={form.description} onChange={set('description')} rows={3} maxLength={1000} />
      </label>

      <div className="row">
        <label>Categoria
          <select value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>Preço (R$)
          <input value={form.price} onChange={set('price')} inputMode="decimal" placeholder="89,90" required />
        </label>
      </div>

      <fieldset>
        <legend>Cores, tamanhos e quantidade em estoque</legend>
        {variants.map((v, i) => (
          <div className="variant-row" key={i}>
            <input
              placeholder="Cor (ex.: Vermelho)"
              value={v.color}
              onChange={(e) => setVariant(i, 'color', e.target.value)}
              maxLength={40}
              aria-label="Cor"
            />
            <select value={v.size} onChange={(e) => setVariant(i, 'size', e.target.value)} aria-label="Tamanho">
              {SIZES.map((s) => <option key={s} value={s}>{sizeLabel(s)}</option>)}
            </select>
            <input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={v.stock}
              onChange={(e) => setVariant(i, 'stock', e.target.value)}
              aria-label="Quantidade"
            />
            <button type="button" className="icon-btn" onClick={() => removeVariant(i)} aria-label="Remover linha">🗑️</button>
          </div>
        ))}
        <button type="button" className="btn small outline" onClick={addVariant}>+ Adicionar cor / tamanho</button>
      </fieldset>

      <label>Foto principal (frente), da galeria ou câmera
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} />
      </label>
      {product?.imageUrl && !file && <img className="form-thumb" src={thumb(product.imageUrl, 200)} alt="Foto principal atual" />}
      {!product?.imageUrl && !file && (
        <p className="muted">Sem foto principal: a peça só aparece na vitrine depois que você enviar uma imagem.</p>
      )}

      <fieldset>
        <legend>Fotos adicionais (verso, detalhes), até {MAX_EXTRA}</legend>
        <div className="extra-photos">
          {existingExtras.map((img) => (
            <div className="extra-photo" key={img.publicId}>
              <img src={thumb(img.url, 160)} alt="Foto adicional" />
              <button type="button" onClick={() => removeExisting(img)} aria-label="Remover foto">✕</button>
            </div>
          ))}
          {newExtras.map((f, idx) => (
            <div className="extra-photo new" key={`${f.name}-${idx}`}>
              <span className="extra-name">{f.name}</span>
              <button type="button" onClick={() => removeNew(idx)} aria-label="Remover foto">✕</button>
            </div>
          ))}
        </div>
        {extraCount < MAX_EXTRA && (
          <label className="btn small outline extra-add">
            + Adicionar fotos
            <input type="file" accept="image/*" multiple onChange={addExtraFiles} hidden />
          </label>
        )}
        <p className="muted">{extraCount} de {MAX_EXTRA} fotos adicionais. Elas aparecem na galeria quando a cliente abre a peça.</p>
      </fieldset>

      <label className="check">
        <input type="checkbox" checked={form.active} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} />
        Visível na vitrine
      </label>

      {error && <p className="error">{error}</p>}

      <div className="row">
        <button className="btn" disabled={saving}>{saving ? 'Salvando…' : 'Salvar'}</button>
        <button type="button" className="btn outline" onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  );
}
