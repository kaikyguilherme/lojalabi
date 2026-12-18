import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext.jsx';
import ProductForm from '../components/ProductForm.jsx';
import CsvImport from '../components/CsvImport.jsx';
import { money, thumb } from '../utils/format.js';

// Resumo do estoque de uma peça: "7 un. · 3 cor(es)"
function stockInfo(p) {
  const vs = p.variants || [];
  const total = vs.reduce((s, v) => s + v.stock, 0);
  const colors = new Set(vs.map((v) => v.color)).size;
  return `${total} un. · ${colors} cor(es)`;
}

export default function Admin() {
  const { username, logout } = useAuth();
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null); // null | 'new' | produto
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/products/admin/list');
      setProducts(data);
      setError('');
    } catch {
      setError('Não foi possível carregar os produtos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const remove = async (p) => {
    if (!window.confirm(`Excluir "${p.name}"? Esta ação não pode ser desfeita.`)) return;
    try {
      await api.delete(`/products/${p._id}`);
      setProducts((list) => list.filter((x) => x._id !== p._id));
    } catch {
      alert('Erro ao excluir o produto.');
    }
  };

  const saved = () => { setEditing(null); load(); };

  return (
    <div className="admin">
      <header className="header">
        <Link to="/" className="logo">lojalabi</Link>
        <div className="admin-user">
          <span>{username}</span>
          <button className="btn small outline" onClick={logout}>Sair</button>
        </div>
      </header>

      <main className="container">
        {editing ? (
          <ProductForm
            product={editing === 'new' ? null : editing}
            onSaved={saved}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <>
            <div className="admin-actions">
              <h1>Peças</h1>
              <button className="btn" onClick={() => setEditing('new')}>+ Nova peça</button>
            </div>

            <CsvImport onDone={load} />

            {loading && <p className="muted center">Carregando…</p>}
            {error && <p className="error">{error}</p>}

            <div className="admin-list">
              {products.map((p) => {
                const total = (p.variants || []).reduce((s, v) => s + v.stock, 0);
                return (
                  <div className="admin-item" key={p._id}>
                    {p.imageUrl ? <img src={thumb(p.imageUrl, 160)} alt="" /> : <div className="no-img">Sem foto</div>}
                    <div className="admin-info">
                      <strong>{p.name}</strong>
                      <span>{p.category} · {money(p.price)} · {stockInfo(p)}</span>
                      <span className="tags">
                        {!p.imageUrl && <em className="tag warn-tag">Foto pendente</em>}
                        {total === 0 && <em className="tag warn-tag">Sem estoque</em>}
                        {!p.active && <em className="tag">Oculta</em>}
                      </span>
                      <small className="muted">
                        Criada por {p.createdBy || '—'} · Atualizada por {p.updatedBy || '—'} em{' '}
                        {new Date(p.updatedAt).toLocaleString('pt-BR')}
                      </small>
                    </div>
                    <div className="admin-btns">
                      <button className="btn small" onClick={() => setEditing(p)}>Editar</button>
                      <button className="btn small danger" onClick={() => remove(p)}>Excluir</button>
                    </div>
                  </div>
                );
              })}
              {!loading && products.length === 0 && <p className="muted center">Nenhuma peça cadastrada.</p>}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
