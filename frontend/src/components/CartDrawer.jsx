import { useEffect } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { money, thumb, buildWhatsAppUrl, sizeLabel, sortBySize } from '../utils/format.js';

export default function CartDrawer() {
  const { items, total, isOpen, closeCart, setQty, changeVariant, removeItem } = useCart();

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && closeCart();
    if (isOpen) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, closeCart]);

  const checkout = () => {
    if (!items.length) return;
    window.open(buildWhatsAppUrl(items, total), '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <div className={`overlay ${isOpen ? 'show' : ''}`} onClick={closeCart} />
      <aside className={`drawer ${isOpen ? 'open' : ''}`} aria-hidden={!isOpen} aria-label="Sacola de compras">
        <div className="drawer-head">
          <h2>Sua sacola</h2>
          <button className="icon-btn" onClick={closeCart} aria-label="Fechar">✕</button>
        </div>

        <div className="drawer-body">
          {items.length === 0 && <p className="muted">Sua sacola está vazia.</p>}
          {items.map((i) => (
            <div className="cart-item" key={i.key}>
              <img src={thumb(i.imageUrl, 200)} alt="" />
              <div className="cart-info">
                <strong>{i.name}</strong>
                <span>{money(i.price)}</span>
                <div className="cart-controls">
                  {!(i.color === 'Padrão' && i.size === 'U') && (
                    <select
                      value={`${i.color}|${i.size}`}
                      onChange={(e) => {
                        const [c, s] = e.target.value.split('|');
                        changeVariant(i.key, c, s);
                      }}
                      aria-label="Cor e tamanho"
                    >
                      {[...i.variants].sort((a, b) => a.color.localeCompare(b.color) || sortBySize(a, b)).map((v) => (
                        <option key={`${v.color}|${v.size}`} value={`${v.color}|${v.size}`}>
                          {v.color} · {sizeLabel(v.size)}
                        </option>
                      ))}
                    </select>
                  )}
                  <div className="qty">
                    <button onClick={() => setQty(i.key, i.qty - 1)} aria-label="Diminuir">−</button>
                    <span>{i.qty}</span>
                    <button
                      onClick={() => setQty(i.key, i.qty + 1)}
                      disabled={i.qty >= i.stock}
                      aria-label="Aumentar"
                    >
                      +
                    </button>
                  </div>
                </div>
                {i.qty >= i.stock && <small className="muted">Máximo disponível: {i.stock}</small>}
              </div>
              <button className="icon-btn" onClick={() => removeItem(i.key)} aria-label="Remover">🗑️</button>
            </div>
          ))}
        </div>

        <div className="drawer-foot">
          <div className="total"><span>Total</span><strong>{money(total)}</strong></div>
          <button className="btn whatsapp" disabled={!items.length} onClick={checkout}>
            Finalizar Pedido no WhatsApp
          </button>
          <small className="muted">Você será redirecionada(o) ao WhatsApp para combinar pagamento e entrega.</small>
        </div>
      </aside>
    </>
  );
}
