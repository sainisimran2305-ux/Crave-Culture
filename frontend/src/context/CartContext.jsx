import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'crave_culture_cart_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore corrupt storage
    }
    return [];
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota issues
    }
  }, [items]);

  const addItem = (dish, customisationNote = '', openDrawer = true) => {
    const key = `${dish.slug || dish._id || dish.id}|${customisationNote}`;
    setItems((prev) => {
      const idx = prev.findIndex((item) => item.key === key);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          key,
          menuItemId: dish._id || null,
          slug: dish.slug || dish.id,
          name: dish.name,
          customisationNote,
          displayName: customisationNote ? `${dish.name} (${customisationNote})` : dish.name,
          priceInr: Number(dish.priceInr ?? dish.price),
          imageUrl: dish.imageUrl || dish.img || '',
          qty: 1,
        },
      ];
    });
    if (openDrawer) setIsDrawerOpen(true);
  };

  const incrementItem = (key) => {
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, qty: item.qty + 1 } : item))
    );
  };

  const decrementItem = (key) => {
    setItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty - 1 } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const removeItem = (key) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totals = useMemo(() => {
    const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
    const subtotalInr = items.reduce((sum, item) => sum + item.priceInr * item.qty, 0);
    const taxInr = Math.round(subtotalInr * 0.05);
    const grandTotalInr = subtotalInr + taxInr;
    return { totalQty, subtotalInr, taxInr, grandTotalInr };
  }, [items]);

  const value = {
    items,
    ...totals,
    isDrawerOpen,
    openDrawer: () => setIsDrawerOpen(true),
    closeDrawer: () => setIsDrawerOpen(false),
    addItem,
    incrementItem,
    decrementItem,
    removeItem,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
