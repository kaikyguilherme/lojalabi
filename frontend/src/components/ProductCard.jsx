import { useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { money, thumb } from '../utils/format.js';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [size, setSize] = useState('');
  const [warn, setWarn] = useState(false);

  const handleAdd = () => {
    if (!size) return setWarn(true);
    addItem(product, size);
    setWarn(false);
  };

  return (
    <article className="card">
      <div className="card-img">
        <img src={thumb(product.imageUrl)} alt={product.name} loading="lazy" />
      </div>
      <div className="card-body">
        <span className="card-cat">{product.category}</span>
        <h3>{product.name}</h3>
        <p className="price">{money(product.price)}</p>
        <div className="sizes" role="group" aria-label="Tamanho">
          {product.sizes.map((s) => (
            <button
              key={s}
              className={`size ${size === s ? 'active' : ''}`}
              onClick={() => { setSize(s); setWarn(false); }}
            >
              {s}
            </button>
          ))}
        </div>
        {warn && <p className="warn">Escolha um tamanho</p>}
        <button className="btn" onClick={handleAdd}>Adicionar à sacola</button>
      </div>
    </article>
  );
}