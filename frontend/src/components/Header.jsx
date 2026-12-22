import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { MENU_CATEGORIES } from '../utils/format.js';

export default function Header() {
  const { count, openCart } = useCart();
  const { pathname, search } = useLocation();
  const category = new URLSearchParams(search).get('category') || '';

  return (
    <header className="site-header">
      <a className="announcement" href={`https://wa.me/${(import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '')}`}>
        Finalize seu pedido pelo WhatsApp
      </a>
      <div className="header-main">
        <span className="header-spacer" aria-hidden="true" />
        <Link to="/" className="logo" aria-label="lojalabi - página inicial">
          <img src="/logo.jpeg" alt="lojalabi" />
        </Link>
        <button className="cart-btn" onClick={openCart} aria-label={`Abrir sacola, ${count} itens`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3.5 4h2l2.1 11.1a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 1.9-1.4L21 8H7" />
            <circle cx="10" cy="20" r="1" />
            <circle cx="18" cy="20" r="1" />
          </svg>
          {count > 0 && <span className="badge">{count}</span>}
        </button>
      </div>
      <nav className="category-nav" aria-label="Categorias">
        {MENU_CATEGORIES.map((item) => {
          const value = item;
          const active = pathname === '/' && category === value;
          const to = value ? `/?category=${encodeURIComponent(value)}` : '/';
          return (
            <Link
              key={item}
              to={to}
              className={[active && 'active', item === 'Promoções' && 'promotion'].filter(Boolean).join(' ')}
              aria-current={active ? 'page' : undefined}
            >
              {item}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}