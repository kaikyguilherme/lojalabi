export const CATEGORIES = ['Conjuntos', 'Sutiãs', 'Calcinhas', 'Pijamas'];
export const SIZES = ['P', 'M', 'G', 'GG'];

export const money = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Pede ao Cloudinary uma versão menor/otimizada da imagem
export const thumb = (url, width = 600) =>
  url && url.includes('/upload/') ? url.replace('/upload/', `/upload/w_${width},c_limit,q_auto,f_auto/`) : url;

export function buildWhatsAppUrl(items, total) {
  const store = import.meta.env.VITE_STORE_NAME || 'lojalabi';
  const phone = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '');

  const lines = items.map(
    (i) => `• ${i.qty}x ${i.name} (Tam. ${i.size}) — ${money(i.price * i.qty)}`
  );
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