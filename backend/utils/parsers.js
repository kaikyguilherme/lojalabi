import { CATEGORIES, SIZES } from '../models/Product.js';

const strip = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export const normalizeKey = (s) => strip(s).toLowerCase().trim();

// "89,90" | "R$ 1.089,90" | "R$79,90" | "89.90" | 89.9  ->  número
export function parsePrice(value) {
  if (typeof value === 'number') return value;
  let s = String(value ?? '').replace(/[R$\s]/g, '');
  if (!s) return NaN;
  s = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s;
  return Number(s);
}

// "M" | "gg" | "Único" | "U" | 48 | "48.0"  ->  valor de SIZES ou null
export function parseSize(value) {
  const s = strip(value).toUpperCase().replace(/\s+/g, '');
  if (['U', 'UNICO', 'UNICA', 'TU', 'TAMANHOUNICO'].includes(s)) return 'U';
  const n = s.replace(/\.0+$/, '');
  return SIZES.includes(n) ? n : null;
}

// Quantidade: inteiro >= 0. Vazio ou inválido -> NaN
export function parseStock(value) {
  const s = String(value ?? '').trim().replace(',', '.');
  if (s === '') return NaN;
  const n = Number(s);
  return Number.isInteger(n) && n >= 0 ? n : NaN;
}

// Lista de variantes vinda do formulário (JSON) -> [{ color, size, stock }]
export function parseVariants(value) {
  let list = value;
  if (typeof value === 'string') {
    try {
      list = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(list)) return [];
  return list.map((v) => {
    const stock = parseStock(v?.stock);
    return {
      color: String(v?.color ?? '').replace(/\s+/g, ' ').trim(),
      size: parseSize(v?.size) ?? String(v?.size ?? ''), // inválido: o Mongoose acusa o erro
      stock: Number.isNaN(stock) ? -1 : stock, // -1 dispara "Quantidade inválida"
    };
  });
}

const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.flatMap((c) => {
    const base = normalizeKey(c); // "conjuntos"
    return [[base, c], [base.replace(/s$/, ''), c]]; // aceita singular
  })
);
Object.assign(CATEGORY_MAP, {
  body: 'Body', bodies: 'Body', bodys: 'Body',
  trio: 'Conjuntos', kit: 'Conjuntos',
  promo: 'Promoções', promocao: 'Promoções', promocoes: 'Promoções',
  'sexy shop': 'Sexy Shop', sexyshop: 'Sexy Shop', 'sex shop': 'Sexy Shop', sexshop: 'Sexy Shop',
});

export const normalizeCategory = (value) => CATEGORY_MAP[normalizeKey(value)] || null;
