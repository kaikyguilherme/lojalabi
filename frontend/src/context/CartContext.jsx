import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const KEY = 'lojalabi_cart';
const keyOf = (productId, color, size) => `${productId}:${color}:${size}`;

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    // descarta itens do formato antigo (sem cor/estoque)
    return Array.isArray(data)
      ? data.filter((i) => i && i.key && i.color && i.size && i.stock > 0 && i.qty > 0 && i.price >= 0)
      : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product, color, size) => {
    const variant = product.variants.find((v) => v.color === color && v.size === size);
    if (!variant || variant.stock < 1) return;
    const key = keyOf(product._id, color, size);

    setItems((prev) => {
      const found = prev.find((i) => i.key === key);
      if (found) {
        return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + 1, variant.stock) } : i));
      }
      return [
        ...prev,
        {
          key,
          productId: product._id,
          name: product.name,
          price: product.price,
          imageUrl: product.imageUrl,
          variants: product.variants.filter((v) => v.stock > 0), // para trocar cor/tamanho na sacola
          color,
          size,
          stock: variant.stock,
          qty: 1,
        },
      ];
    });
    setIsOpen(true);
  };

  // a quantidade nunca passa do estoque
  const setQty = (key, qty) =>
    setItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: Math.min(qty, i.stock) } : i))
        .filter((i) => i.qty > 0)
    );

  const changeVariant = (key, color, size) =>
    setItems((prev) => {
      const item = prev.find((i) => i.key === key);
      if (!item) return prev;
      const v = item.variants.find((x) => x.color === color && x.size === size);
      if (!v || (color === item.color && size === item.size)) return prev;

      const newKey = keyOf(item.productId, color, size);
      const existing = prev.find((i) => i.key === newKey);
      if (existing) {
        // já existe a mesma peça nessa cor/tamanho: soma as quantidades
        return prev
          .filter((i) => i.key !== key)
          .map((i) => (i.key === newKey ? { ...i, qty: Math.min(i.qty + item.qty, v.stock) } : i));
      }
      return prev.map((i) =>
        i.key === key ? { ...i, key: newKey, color, size, stock: v.stock, qty: Math.min(item.qty, v.stock) } : i
      );
    });

  const removeItem = (key) => setItems((prev) => prev.filter((i) => i.key !== key));
  const clear = () => setItems([]);

  const total = useMemo(() => items.reduce((s, i) => s + i.price * i.qty, 0), [items]);
  const count = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items]);

  return (
    <CartContext.Provider
      value={{
        items, total, count, isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem, setQty, changeVariant, removeItem, clear,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
