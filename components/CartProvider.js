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

  const lineMatches = (item, id, variantId) => item.id === id && (item.variantId || null) === (variantId || null);
  const addToCart = useCallback((id, variantId = null) => setItems((previous) => {
    const found = previous.find((item) => lineMatches(item, id, variantId));
    return found ? previous.map((item) => lineMatches(item, id, variantId) ? { ...item, quantity: item.quantity + 1 } : item) : [...previous, { id, variantId, quantity: 1 }];
  }), []);
  const setQuantity = useCallback((id, quantity, variantId = null) => setItems((previous) => quantity <= 0 ? previous.filter((item) => !lineMatches(item, id, variantId)) : previous.map((item) => lineMatches(item, id, variantId) ? { ...item, quantity } : item)), []);
  const remove = useCallback((id, variantId = null) => setItems((previous) => previous.filter((item) => !lineMatches(item, id, variantId))), []);
  const clear = useCallback(() => setItems([]), []);
  const value = useMemo(() => ({
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    add: addToCart, setQuantity, remove, clear,
  }), [items, addToCart, setQuantity, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
