import { Outlet, Link } from 'react-router-dom';
import Header from './Header.jsx';
import CartDrawer from './CartDrawer.jsx';
import CookieBanner from './CookieBanner.jsx';

export default function Layout() {
  return (
    <>
      <Header />
      <main className="container">
        <Outlet />
      </main>
      <footer className="footer">
        <p>© {new Date().getFullYear()} lojalabi</p>
        <Link to="/privacidade">Política de Privacidade</Link>
      </footer>
      <CartDrawer />
      <CookieBanner />
    </>
  );
}