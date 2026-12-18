import { useMemo, useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { money, thumb, sortBySize, sizeLabel } from '../utils/format.js';

export default function ProductCard({ product }) {
  const { addItem } = useCart();

  // só aparecem cores que ainda têm alguma unidade
  const colors = useMemo(
    () => [...new Set(product.variants.filter((v) => v.stock > 0).map((v) => v.color))],
    [product.variants]
  );

  const [color, setColor] = useState(colors.length === 1 ? colors[0] : '');
  const [size, setSize] = useState('');
  const [warn, setWarn] = useState('');

  const options = product.variants.filter((v) => v.color === color).sort(sortBySize);
  const selected = options.find((v) => v.size === size);

  const pickColor = (c) => {
    setColor(c);
    setSize('');
    setWarn('');
  };

  const handleAdd = () => {
    if (!color) return setWarn('Escolha uma cor');
    if (!size) return setWarn('Escolha um tamanho');
    addItem(product, color, size);
    setWarn('');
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

        <div className="color-chips" role="group" aria-label="Cor">
          {colors.map((c) => (
            <button key={c} className={`color-chip ${color === c ? 'active' : ''}`} onClick={() => pickColor(c)}>
              {c}
            </button>
          ))}
        </div>

        <div className="sizes" role="group" aria-label="Tamanho">
          {color === '' && <span className="muted">Escolha a cor para ver os tamanhos</span>}
          {options.map((v) => (
            <button
              key={v.size}
              className={`size ${size === v.size ? 'active' : ''}`}
              disabled={v.stock < 1}
              onClick={() => { setSize(v.size); setWarn(''); }}
              title={v.stock < 1 ? 'Esgotado' : ''}
            >
              {sizeLabel(v.size)}
            </button>
          ))}
        </div>

        {selected && selected.stock <= 3 && (
          <p className="stock-note">{selected.stock === 1 ? 'Última unidade!' : `Restam ${selected.stock}`}</p>
        )}
        {warn && <p className="warn">{warn}</p>}
        <button className="btn" onClick={handleAdd}>Adicionar à sacola</button>
      </div>
    </article>
  );
}
