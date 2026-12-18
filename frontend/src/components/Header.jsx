import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

export default function Header() {
  const { count, openCart } = useCart();
  return (
    <header className="header">
      <Link to="/" className="logo" aria-label="Labi - página inicial">
        <img src="/logo.jpeg" alt="Labi Fashion Brand" />
      </Link>
      <button className="cart-btn" onClick={openCart} aria-label={`Abrir sacola, ${count} itens`}>
        🛍️
        {count > 0 && <span className="badge">{count}</span>}
      </button>
    </header>
  );
}