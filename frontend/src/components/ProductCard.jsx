import { money, thumb } from '../utils/format.js';

export default function ProductCard({ product, onClick, isNew }) {

  return (
    <button className="card" type="button" onClick={onClick} aria-label={`Ver ${product.name}`}>
      <span className="card-img">
        <img src={thumb(product.imageUrl, 400)} alt={product.name} loading="lazy" />
        {isNew && <span className="new-badge">Novidade</span>}
      </span>
      <span className="card-body">
        <span className="card-name">{product.name}</span>
        <span className="price">{money(product.price)}</span>
      </span>
    </button>
  );
}
