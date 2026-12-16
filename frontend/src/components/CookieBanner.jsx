import { useState } from 'react';
import { Link } from 'react-router-dom';

const KEY = 'lojalabi_cookie_notice';

export default function CookieBanner() {
  const [visible, setVisible] = useState(() => !localStorage.getItem(KEY));
  if (!visible) return null;

  const accept = () => {
    localStorage.setItem(KEY, '1');
    setVisible(false);
  };

  return (
    <div className="cookie" role="region" aria-label="Aviso de cookies">
      <p>
        Usamos apenas armazenamento essencial do navegador para guardar sua sacola. Não usamos cookies de
        publicidade ou rastreamento. <Link to="/privacidade">Saiba mais</Link>.
      </p>
      <button className="btn small" onClick={accept}>Entendi</button>
    </div>
  );
}