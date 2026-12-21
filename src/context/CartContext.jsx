import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('sorath_cart_items');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [tableNumber, setTableNumberState] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const qrTable = params.get('table');
    if (qrTable) {
      const padded = String(qrTable).trim().padStart(2, '0');
      localStorage.setItem('sorath_table_number', padded);
      localStorage.setItem('sorath_table_locked_qr', '1');
      return padded;
    }
    return localStorage.getItem('sorath_table_number') || '';
  });

  const [isQrDetected, setIsQrDetected] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return Boolean(params.get('table')) || localStorage.getItem('sorath_table_locked_qr') === '1';
  });

  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('sorath_cart_items', JSON.stringify(items));
  }, [items]);

  const setTableNumber = (num, fromQr = false) => {
    const padded = num ? String(num).trim().padStart(2, '0') : '';
    setTableNumberState(padded);
    if (padded) {
      localStorage.setItem('sorath_table_number', padded);
    } else {
      localStorage.removeItem('sorath_table_number');
    }
    if (fromQr) {
      setIsQrDetected(true);
      localStorage.setItem('sorath_table_locked_qr', '1');
    }
  };

  const addToCart = (dish) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === dish.id);
      if (existing) {
        return prev.map((i) => (i.id === dish.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          id: dish.id,
          name: dish.name,
          price: Number(dish.price),
          image: dish.image,
          isVeg: dish.isVeg !== false,
          quantity: 1,
        },
      ];
    });
    window.SorathError?.showToast(`${dish.name} added to cart`, 'success');
  };

  const updateQuantity = (id, delta) => {
    setItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeFromCart = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clearCart = () => {
    setItems([]);
    setSpecialInstructions('');
    localStorage.removeItem('sorath_cart_items');
  };

  const subtotal = useMemo(
    () => Number(items.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2)),
    [items]
  );
  const taxAmount = useMemo(() => Number((subtotal * 0.05).toFixed(2)), [subtotal]);
  const totalAmount = useMemo(() => Number((subtotal + taxAmount).toFixed(2)), [subtotal, taxAmount]);
  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        tableNumber,
        setTableNumber,
        isQrDetected,
        specialInstructions,
        setSpecialInstructions,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        subtotal,
        taxAmount,
        totalAmount,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
