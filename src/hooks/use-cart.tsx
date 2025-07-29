
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useToast } from './use-toast';

export type CartItem = {
    id: string; // A unique ID for the cart item, e.g., `${productId}-${variantSku}`
    productId: string;
    name: string;
    price: number;
    quantity: number;
    imageUrl?: string;
    variant?: Record<string, string>;
    seller: string;
    sellerStripeAccountId: string;
};

export type Cart = {
    items: CartItem[];
    deliveryFee: number;
};

type CartState = {
  cart: Cart;
  loading: boolean;
  addItem: (item: CartItem) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartState | undefined>(undefined);

const getInitialCart = (): Cart => {
    if (typeof window === 'undefined') {
        return { items: [], deliveryFee: 5.00 };
    }
    try {
        const item = window.localStorage.getItem('povo_cart');
        return item ? JSON.parse(item) : { items: [], deliveryFee: 5.00 };
    } catch (error) {
        console.error("Error reading cart from localStorage", error);
        return { items: [], deliveryFee: 5.00 };
    }
}

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<Cart>({ items: [], deliveryFee: 5.00 });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Effect to load cart from localStorage on initial client-side render
  useEffect(() => {
    setCart(getInitialCart());
    setLoading(false);
  }, []);

  // Effect to persist cart to localStorage whenever it changes
  useEffect(() => {
    if(!loading) {
        try {
            window.localStorage.setItem('povo_cart', JSON.stringify(cart));
        } catch (error) {
            console.error("Error saving cart to localStorage", error);
        }
    }
  }, [cart, loading]);

  const addItem = (itemToAdd: CartItem) => {
    setCart(prevCart => {
      // Enforce single-seller cart
      if (prevCart.items.length > 0 && prevCart.items[0].sellerStripeAccountId !== itemToAdd.sellerStripeAccountId) {
        toast({
            title: "Carrinho Atualizado",
            description: "Seu carrinho foi limpo pois só é possível comprar de um vendedor por vez.",
            variant: "destructive"
        });
        return { ...prevCart, items: [itemToAdd] }; // Start a new cart with the new item
      }

      const existingItemIndex = prevCart.items.findIndex(item => item.id === itemToAdd.id);
      
      if (existingItemIndex > -1) {
        // Update quantity if item already exists
        const newItems = [...prevCart.items];
        const existingItem = newItems[existingItemIndex];
        newItems[existingItemIndex] = { ...existingItem, quantity: existingItem.quantity + itemToAdd.quantity };
        return { ...prevCart, items: newItems };
      } else {
        // Add new item
        return { ...prevCart, items: [...prevCart.items, itemToAdd] };
      }
    });
  };

  const removeItem = (itemId: string) => {
    setCart(prevCart => ({
      ...prevCart,
      items: prevCart.items.filter(item => item.id !== itemId),
    }));
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId);
      return;
    }
    setCart(prevCart => ({
      ...prevCart,
      items: prevCart.items.map(item =>
        item.id === itemId ? { ...item, quantity } : item
      ),
    }));
  };

  const clearCart = () => {
    setCart({ items: [], deliveryFee: 5.00 });
  };
  
  const value = { cart, loading, addItem, removeItem, updateQuantity, clearCart };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
