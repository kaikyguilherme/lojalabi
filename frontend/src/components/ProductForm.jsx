import { useState } from 'react';
import api from '../api';
import { CATEGORIES, SIZES, thumb } from '../utils/format.js';

export default function ProductForm({ product, onSaved, onCancel }) {
  const [form, setForm] = useState({
    name: product?.name || '',
    description: product?.description || '',
    category: product?.category || CATEGORIES[0],
    price: product ? String(product.price).replace('.', ',') : '',
    sizes: product?.sizes || [],
    active: product?.active ?? true,
  });
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const toggleSize = (s) =>
    setForm((f) => ({ ...f, sizes: f.sizes.includes(s) ? f.sizes.filter((x) => x !== s) : [...f.sizes, s] }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.sizes.length) return setError('Selecione ao menos um tamanho.');

    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('description', form.description);
    fd.append('category', form.category);
    fd.append('price', form.price);
    fd.append('sizes', JSON.stringify(form.sizes));
    fd.append('active', form.active);
    if (file) fd.append('image', file);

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
        <legend>Tamanhos disponíveis</legend>
        <div className="sizes">
          {SIZES.map((s) => (
            <button type="button" key={s} className={`size ${form.sizes.includes(s) ? 'active' : ''}`} onClick={() => toggleSize(s)}>
              {s}
            </button>
          ))}
        </div>
      </fieldset>

      <label>Foto (galeria ou câmera)
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} />
      </label>
      {product?.imageUrl && !file && <img className="form-thumb" src={thumb(product.imageUrl, 200)} alt="Foto atual" />}
      {!product?.imageUrl && !file && <p className="muted">Sem foto: a peça só aparece na vitrine depois que você enviar uma imagem.</p>}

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