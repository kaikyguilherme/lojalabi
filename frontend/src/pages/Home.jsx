import { useEffect, useState } from 'react';
import api from '../api';
import Filters from '../components/Filters.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function Home() {
  const [category, setCategory] = useState('');
  const [size, setSize] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get('/products', { params: { category: category || undefined, size: size || undefined } })
      .then(({ data }) => { if (!cancelled) { setProducts(data); setError(''); } })
      .catch(() => { if (!cancelled) setError('Não foi possível carregar o catálogo. Tente novamente.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [category, size]);

  return (
    <>
      <section className="hero">
        <h1>Lingerie com delicadeza</h1>
        <p>Escolha suas peças e finalize o pedido pelo WhatsApp.</p>
      </section>

      <Filters category={category} size={size} onCategory={setCategory} onSize={setSize} />

      {loading && <p className="muted center">Carregando…</p>}
      {error && <p className="error center">{error}</p>}
      {!loading && !error && products.length === 0 && (
        <p className="muted center">Nenhuma peça encontrada com esses filtros.</p>
      )}

      <div className="grid">
        {products.map((p) => <ProductCard key={p._id} product={p} />)}
      </div>
    </>
  );
}