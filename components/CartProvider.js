"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "stockly-cart-v1";

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try { setItems(JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]")); } catch { setItems([]); }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const add = useCallback((id) => setItems((previous) => {
    const found = previous.find((item) => item.id === id);
    return found ? previous.map((item) => item.id === id ? { ...item, quantity: item.quantity + 1 } : item) : [...previous, { id, quantity: 1 }];
  }), []);
  const setQuantity = useCallback((id, quantity) => setItems((previous) => quantity <= 0 ? previous.filter((item) => item.id !== id) : previous.map((item) => item.id === id ? { ...item, quantity } : item)), []);
  const remove = useCallback((id) => setItems((previous) => previous.filter((item) => item.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);
  const value = useMemo(() => ({
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    add, setQuantity, remove, clear,
  }), [items, add, setQuantity, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
