import React, { createContext, useContext, useState } from "react";
import type { CartItem, Product, SellerOffer } from "../types/marketplace";

interface CartContextValue {
  items: CartItem[];
  addItem: (product: Product, offer: SellerOffer) => void;
  removeItem: (offerId: string) => void;
  clearCart: () => void;
  totalPrice: number;
  totalCount: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = (product: Product, offer: SellerOffer) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.offer.id === offer.id);
      if (existing) {
        return prev.map((i) =>
          i.offer.id === offer.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [...prev, { product, offer, quantity: 1 }];
    });
  };

  const removeItem = (offerId: string) => {
    setItems((prev) => prev.filter((i) => i.offer.id !== offerId));
  };

  const clearCart = () => setItems([]);

  const totalPrice = items.reduce(
    (sum, i) => sum + i.offer.price * i.quantity,
    0,
  );
  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, clearCart, totalPrice, totalCount }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
};
