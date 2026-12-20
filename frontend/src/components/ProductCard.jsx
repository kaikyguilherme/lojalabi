import { money, thumb } from '../utils/format.js';

export default function ProductCard({ product, onClick, isNew }) {
  const secondImage = product.extraImages?.find((image) => image?.url)?.url;

  return (
    <button className="card" type="button" onClick={onClick} aria-label={`Ver ${product.name}`}>
      <span className={`card-img ${secondImage ? 'has-secondary-image' : ''}`}>
        <img className="card-image-primary" src={thumb(product.imageUrl, 400)} alt={product.name} loading="lazy" />
        {secondImage && (
          <img
            className="card-image-secondary"
            src={thumb(secondImage, 400)}
            alt=""
            aria-hidden="true"
            loading="lazy"
          />
        )}
        {isNew && <span className="new-badge">Novidade</span>}
      </span>
      <span className="card-body">
        <span className="card-name">{product.name}</span>
        <span className="price">{money(product.price)}</span>
      </span>
    </button>
  );
}
