import { CATEGORIES, SIZES } from '../models/Product.js';

const strip = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export const normalizeKey = (s) => strip(s).toLowerCase().trim();

// "89,90" | "R$ 1.089,90" | "89.90" | 89.9  ->  número
export function parsePrice(value) {
  if (typeof value === 'number') return value;
  let s = String(value ?? '').replace(/[R$\s]/g, '');
  if (!s) return NaN;
  s = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s;
  return Number(s);
}

// array | JSON '["P","M"]' | "P M G" | "P/M/G" | "P;M;G"
export function parseSizes(value) {
  let list = value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      list = Array.isArray(parsed) ? parsed : value.split(/[\s,;/|]+/);
    } catch {
      list = value.split(/[\s,;/|]+/);
    }
  }
  if (!Array.isArray(list)) return [];
  const clean = list.map((s) => String(s).trim().toUpperCase()).filter((s) => SIZES.includes(s));
  return [...new Set(clean)];
}

const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.flatMap((c) => {
    const base = normalizeKey(c); // "conjuntos"
    return [[base, c], [base.replace(/s$/, ''), c]]; // aceita singular
  })
);

export const normalizeCategory = (value) => CATEGORY_MAP[normalizeKey(value)] || null;