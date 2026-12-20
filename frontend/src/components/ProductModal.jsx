import { useEffect, useMemo, useRef, useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { money, sizeLabel, sortBySize, thumb } from '../utils/format.js';

export default function ProductModal({ product, onClose, isNew }) {
  const { addItem } = useCart();
  const closeRef = useRef(null);
  const colors = useMemo(
    () => [...new Set(product.variants.filter((variant) => variant.stock > 0).map((variant) => variant.color))],
    [product.variants]
  );
  const [color, setColor] = useState(colors.length === 1 ? colors[0] : '');
  const [size, setSize] = useState('');
  const [warning, setWarning] = useState('');
  const options = product.variants.filter((variant) => variant.color === color).sort(sortBySize);
  const selected = options.find((variant) => variant.size === size);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const dialog = event.currentTarget;
      const focusable = [...dialog.querySelectorAll('button:not(:disabled), [href], select, textarea, input')];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const dialog = document.querySelector('.product-modal');
    dialog?.addEventListener('keydown', onKeyDown);
    return () => {
      dialog?.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [onClose]);

  const handleAdd = () => {
    if (!color) {
      setWarning('Escolha uma cor');
      return;
    }
    if (!size) {
      setWarning('Escolha um tamanho');
      return;
    }
    addItem(product, color, size);
    onClose();
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="modal-product-name">
        <button ref={closeRef} className="modal-close icon-btn" type="button" onClick={onClose} aria-label="Fechar">
          ×
        </button>
        <div className="modal-image">
          <img src={thumb(product.imageUrl, 900)} alt={product.name} />
          {isNew && <span className="new-badge">Novidade</span>}
        </div>
        <div className="modal-details">
          <span className="modal-category">{product.category}</span>
          <h2 id="modal-product-name">{product.name}</h2>
          <p className="modal-price">{money(product.price)}</p>
          {product.description && <p className="modal-description">{product.description}</p>}

          <div className="choice-group">
            <h3>Cor</h3>
            {colors.length ? (
              <div className="color-chips" role="group" aria-label="Cor">
                {colors.map((item) => (
                  <button
                    key={item}
                    className={`color-chip ${color === item ? 'active' : ''}`}
                    type="button"
                    aria-pressed={color === item}
                    onClick={() => { setColor(item); setSize(''); setWarning(''); }}
                  >
                    {item}
                  </button>
                ))}
              </div>
            ) : <p className="muted">Sem estoque disponível.</p>}
          </div>

          <div className="choice-group">
            <h3>Tamanho</h3>
            <div className="sizes" role="group" aria-label="Tamanho">
              {color && options.map((variant) => (
                <button
                  key={variant.size}
                  className={`size ${size === variant.size ? 'active' : ''}`}
                  type="button"
                  disabled={variant.stock < 1}
                  aria-pressed={size === variant.size}
                  title={variant.stock < 1 ? 'Esgotado' : ''}
                  onClick={() => { setSize(variant.size); setWarning(''); }}
                >
                  {sizeLabel(variant.size)}
                </button>
              ))}
              {!color && <span className="muted">Escolha uma cor para ver os tamanhos.</span>}
            </div>
          </div>

          {selected && selected.stock <= 3 && (
            <p className="stock-note">{selected.stock === 1 ? 'Última unidade!' : `Restam ${selected.stock}`}</p>
          )}
          {warning && <p className="warn" role="alert">{warning}</p>}
          <button className="btn modal-add" type="button" onClick={handleAdd}>Adicionar à sacola</button>
        </div>
      </section>
    </div>
  );
}
