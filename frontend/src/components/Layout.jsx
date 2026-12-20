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
        <div className="footer-columns">
          <section>
            <h2>Atendimento</h2>
            <a href={`https://wa.me/${(import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '')}`}>
              Fale conosco pelo WhatsApp
            </a>
          </section>
          <section>
            <h2>Institucional</h2>
            <Link to="/privacidade">Política de Privacidade</Link>
          </section>
          <section>
            <h2>lojalabi</h2>
            <p>Lingerie com delicadeza.</p>
          </section>
        </div>
        <p className="footer-copyright">© {new Date().getFullYear()} lojalabi</p>
      </footer>
      <CartDrawer />
      <CookieBanner />
    </>
  );
}