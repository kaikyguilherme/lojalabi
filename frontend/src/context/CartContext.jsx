import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const KEY = 'lojalabi_cart';
const MAX_QTY = 20;

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(data) ? data.filter((i) => i && i.key && i.price >= 0 && i.qty > 0) : [];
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

  const addItem = (product, size) => {
    const key = `${product._id}:${size}`;
    setItems((prev) => {
      const found = prev.find((i) => i.key === key);
      if (found) return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + 1, MAX_QTY) } : i));
      return [
        ...prev,
        {
          key,
          productId: product._id,
          name: product.name,
          price: product.price,
          imageUrl: product.imageUrl,
          sizes: product.sizes,
          size,
          qty: 1,
        },
      ];
    });
    setIsOpen(true);
  };

  const setQty = (key, qty) =>
    setItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: Math.min(qty, MAX_QTY) } : i))
        .filter((i) => i.qty > 0)
    );

  const changeSize = (key, newSize) =>
    setItems((prev) => {
      const item = prev.find((i) => i.key === key);
      if (!item || item.size === newSize) return prev;
      const newKey = `${item.productId}:${newSize}`;
      const existing = prev.find((i) => i.key === newKey);
      if (existing) {
        // já existe o mesmo produto no tamanho novo: soma as quantidades
        return prev
          .filter((i) => i.key !== key)
          .map((i) => (i.key === newKey ? { ...i, qty: Math.min(i.qty + item.qty, MAX_QTY) } : i));
      }
      return prev.map((i) => (i.key === key ? { ...i, key: newKey, size: newSize } : i));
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
        addItem, setQty, changeSize, removeItem, clear,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);