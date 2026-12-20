import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import Filters from '../components/Filters.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ProductModal from '../components/ProductModal.jsx';
import { MENU_CATEGORIES } from '../utils/format.js';

const PAGE_SIZE = 20;

function isNewProduct(product) {
  if (!product.createdAt) return false;
  const age = Date.now() - new Date(product.createdAt).getTime();
  return Number.isFinite(age) && age >= 0 && age <= 30 * 24 * 60 * 60 * 1000;
}

export default function Home() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get('category') || '';
  const [size, setSize] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [sort, setSort] = useState('recent');
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get('/products', { params: { category: category || undefined, size: size || undefined } })
      .then(({ data }) => { if (!cancelled) { setProducts(data); setError(false); } })
      .catch(() => { if (!cancelled) setError(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [category, size, retry]);

  useEffect(() => {
    setPage(1);
  }, [category, size, sort]);

  const sortedProducts = useMemo(() => {
    const list = [...products];
    if (sort === 'price-asc') list.sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === 'price-desc') list.sort((a, b) => Number(b.price) - Number(a.price));
    if (sort === 'recent') list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return list;
  }, [products, sort]);
  const pageCount = Math.ceil(sortedProducts.length / PAGE_SIZE);
  const visibleProducts = sortedProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const categoryTitle = category && MENU_CATEGORIES.includes(category) ? category.toUpperCase() : 'TODAS AS PEÇAS';
  const closeModal = useCallback(() => setSelectedProduct(null), []);

  const changePage = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="catalog">
      <div className="catalog-heading">
        <h1>{categoryTitle}</h1>
        <p>{products.length} {products.length === 1 ? 'peça' : 'peças'}</p>
      </div>

      <section className="catalog-toolbar" aria-label="Ordenar e filtrar produtos">
        <button className="filter-button" type="button" onClick={() => setFiltersOpen(true)}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M5.5 10h9M8 15h4" /></svg>
          Filtrar
          {size && <span className="filter-dot" aria-label="Filtro ativo" />}
        </button>
        <label className="sort-control">
          <span>Ordenar:</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Ordenar produtos">
            <option value="recent">Mais recentes</option>
            <option value="price-asc">Menor preço</option>
            <option value="price-desc">Maior preço</option>
          </select>
        </label>
      </section>

      {filtersOpen && (
        <Filters
          size={size}
          onSize={setSize}
          onClear={() => setSize('')}
          onClose={() => setFiltersOpen(false)}
        />
      )}

      {loading && (
        <div className="grid" aria-label="Carregando catálogo" aria-busy="true">
          {Array.from({ length: 8 }, (_, index) => <div className="product-skeleton" key={index} />)}
        </div>
      )}
      {!loading && error && (
        <div className="catalog-state">
          <p className="error">Estamos carregando o catálogo, isso pode levar alguns segundos</p>
          <button className="btn outline" type="button" onClick={() => { setError(false); setLoading(true); setRetry((value) => value + 1); }}>
            Tentar novamente
          </button>
        </div>
      )}
      {!loading && !error && products.length === 0 && <p className="catalog-empty">Nenhuma peça encontrada</p>}

      <div className="grid">
        {!loading && !error && visibleProducts.map((product) => (
          <ProductCard
            key={product._id}
            product={product}
            isNew={isNewProduct(product)}
            onClick={() => setSelectedProduct(product)}
          />
        ))}
      </div>

      {!loading && !error && pageCount > 1 && (
        <nav className="pagination" aria-label="Paginação">
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
            <button
              key={number}
              className={page === number ? 'active' : ''}
              type="button"
              aria-current={page === number ? 'page' : undefined}
              onClick={() => changePage(number)}
            >
              {number}
            </button>
          ))}
        </nav>
      )}
      {selectedProduct && (
        <ProductModal
          key={selectedProduct._id}
          product={selectedProduct}
          isNew={isNewProduct(selectedProduct)}
          onClose={closeModal}
        />
      )}
    </section>
  );
}