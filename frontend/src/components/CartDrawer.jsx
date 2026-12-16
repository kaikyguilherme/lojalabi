import { useEffect } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { money, thumb, buildWhatsAppUrl } from '../utils/format.js';

export default function CartDrawer() {
  const { items, total, isOpen, closeCart, setQty, changeSize, removeItem } = useCart();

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
                  <select value={i.size} onChange={(e) => changeSize(i.key, e.target.value)} aria-label="Tamanho">
                    {i.sizes.map((s) => <option key={s}>{s}</option>)}
                  </select>
                  <div className="qty">
                    <button onClick={() => setQty(i.key, i.qty - 1)} aria-label="Diminuir">−</button>
                    <span>{i.qty}</span>
                    <button onClick={() => setQty(i.key, i.qty + 1)} aria-label="Aumentar">+</button>
                  </div>
                </div>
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