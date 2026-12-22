export const CATEGORIES = ['Conjuntos', 'Body', 'Camisolas', 'Pijamas', 'Fantasias', 'Personalizados', 'Sexy Shop', 'Promoções', 'Sutiãs', 'Calcinhas'];
export const MENU_CATEGORIES = ['Conjuntos', 'Body', 'Camisolas', 'Pijamas', 'Fantasias', 'Personalizados', 'Sexy Shop', 'Promoções'];
export const SIZES = ['P', 'M', 'G', 'GG', 'U', '46', '48', '50', '52', '54', '56']; // U = tamanho único

export const sizeLabel = (s) => (s === 'U' ? 'Único' : s);
export const sortBySize = (a, b) => SIZES.indexOf(a.size) - SIZES.indexOf(b.size);

export const money = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Pede ao Cloudinary uma versão menor/otimizada da imagem
export const thumb = (url, width = 600) =>
  url && url.includes('/upload/') ? url.replace('/upload/', `/upload/w_${width},c_limit,q_auto,f_auto/`) : url;

export function buildWhatsAppUrl(items, total) {
  const store = import.meta.env.VITE_STORE_NAME || 'lojalabi';
  const phone = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '');

  const lines = items.map((i) => {
    const details = [];
    if (i.color !== 'Padrão') details.push(i.color);
    if (!(i.color === 'Padrão' && i.size === 'U')) details.push(`Tam. ${sizeLabel(i.size)}`);
    const variant = details.length ? ` (${details.join(', ')})` : '';
    return `• ${i.qty}x ${i.name}${variant} — ${money(i.price * i.qty)}`;
  });
  const text = [
    `Olá! Gostaria de fazer um pedido na ${store}:`,
    '',
    ...lines,
    '',
    `*Total: ${money(total)}*`,
    '',
    'Aguardo a confirmação de disponibilidade e a forma de pagamento. 😊',
  ].join('\n');

  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
