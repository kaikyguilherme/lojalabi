import { useEffect, useMemo, useRef, useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { money, sizeLabel, sortBySize, thumb } from '../utils/format.js';

export default function ProductModal({ product, onClose, isNew }) {
  const { addItem } = useCart();
  const closeRef = useRef(null);
  const touchStartX = useRef(null);
  const images = useMemo(
    () => [product.imageUrl, ...(product.extraImages || []).map((image) => image.url)].filter(Boolean),
    [product.imageUrl, product.extraImages]
  );
  const [activeImage, setActiveImage] = useState(0);
  const colors = useMemo(
    () => [...new Set(product.variants.filter((variant) => variant.stock > 0).map((variant) => variant.color))],
    [product.variants]
  );
  const initialColor = colors.length === 1 ? colors[0] : '';
  const initialOptions = product.variants.filter((variant) => variant.color === initialColor);
  const initialSize = initialOptions.length === 1 && initialOptions[0].size === 'U' ? 'U' : '';
  const [color, setColor] = useState(initialColor);
  const [size, setSize] = useState(initialSize);
  const [warning, setWarning] = useState('');
  const options = product.variants.filter((variant) => variant.color === color).sort(sortBySize);
  const hasSingleUniqueSize = options.length === 1 && options[0].size === 'U';
  const hasColorChoice = !(colors.length === 1 && colors[0] === 'Padrão');
  const selected = options.find((variant) => variant.size === size);

  useEffect(() => {
    setActiveImage(0);
  }, [product]);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setActiveImage(0);
        onClose();
        return;
      }
      if (images.length > 1 && event.key === 'ArrowLeft') {
        event.preventDefault();
        setActiveImage((current) => (current - 1 + images.length) % images.length);
        return;
      }
      if (images.length > 1 && event.key === 'ArrowRight') {
        event.preventDefault();
        setActiveImage((current) => (current + 1) % images.length);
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
  }, [images.length, onClose]);

  const closeModal = () => {
    setActiveImage(0);
    onClose();
  };

  const showPreviousImage = () => {
    setActiveImage((current) => (current - 1 + images.length) % images.length);
  };

  const showNextImage = () => {
    setActiveImage((current) => (current + 1) % images.length);
  };

  const handleTouchStart = (event) => {
    touchStartX.current = event.changedTouches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return;
    const distance = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(distance) < 40 || images.length < 2) return;
    if (distance > 0) showPreviousImage();
    else showNextImage();
  };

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
    closeModal();
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && closeModal()}>
      <section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="modal-product-name">
        <button ref={closeRef} className="modal-close icon-btn" type="button" onClick={closeModal} aria-label="Fechar">
          ×
        </button>
        <div className="modal-scroll">
          <div className="modal-image">
            {images.length > 1 && (
              <div className="modal-thumbnails" aria-label="Miniaturas das fotos">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    className={`modal-thumbnail ${index === activeImage ? 'active' : ''}`}
                    type="button"
                    aria-label={`Ver foto ${index + 1}`}
                    aria-pressed={index === activeImage}
                    onClick={() => setActiveImage(index)}
                  >
                    <img src={thumb(image, 120)} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
            <div
              className="modal-image-main"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {images[activeImage] && <img src={thumb(images[activeImage], 900)} alt={product.name} />}
              {isNew && <span className="new-badge">Novidade</span>}
              {images.length > 1 && (
                <>
                  <button
                    className="modal-image-arrow previous"
                    type="button"
                    aria-label="Foto anterior"
                    onClick={showPreviousImage}
                  >
                    ‹
                  </button>
                  <button
                    className="modal-image-arrow next"
                    type="button"
                    aria-label="Próxima foto"
                    onClick={showNextImage}
                  >
                    ›
                  </button>
                  <div className="modal-image-dots" aria-label={`Foto ${activeImage + 1} de ${images.length}`}>
                    {images.map((image, index) => (
                      <button
                        key={`${image}-dot-${index}`}
                        className={`modal-image-dot ${index === activeImage ? 'active' : ''}`}
                        type="button"
                        aria-label={`Ir para foto ${index + 1}`}
                        aria-current={index === activeImage ? 'true' : undefined}
                        onClick={() => setActiveImage(index)}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="modal-details">
            <div className="modal-details-content">
              <span className="modal-category">{product.category}</span>
              <h2 id="modal-product-name">{product.name}</h2>
              <p className="modal-price">{money(product.price)}</p>
              {product.description && <p className="modal-description">{product.description}</p>}

              {hasColorChoice && (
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
                          onClick={() => {
                            const colorOptions = product.variants.filter((variant) => variant.color === item);
                            setColor(item);
                            setSize(colorOptions.length === 1 && colorOptions[0].size === 'U' ? 'U' : '');
                            setWarning('');
                          }}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  ) : <p className="muted">Sem estoque disponível.</p>}
                </div>
              )}

              <div className="choice-group">
                <h3>Tamanho</h3>
                <div className="sizes" role="group" aria-label="Tamanho">
                  {hasSingleUniqueSize && <span>Tamanho único</span>}
                  {color && !hasSingleUniqueSize && options.map((variant) => (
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
            </div>

            <div className="modal-footer">
              {selected && selected.stock <= 3 && (
                <p className="stock-note">{selected.stock === 1 ? 'Última unidade!' : `Restam ${selected.stock}`}</p>
              )}
              {warning && <p className="warn" role="alert">{warning}</p>}
              <button className="btn modal-add" type="button" onClick={handleAdd}>Adicionar à sacola</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
