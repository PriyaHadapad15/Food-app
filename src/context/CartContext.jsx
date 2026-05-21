import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

export function CartProvider({ children }) {
  // Load persistent cart state from localStorage (persistent across browser sessions)
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('bitedash_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeRestaurant, setActiveRestaurant] = useState(() => {
    const saved = localStorage.getItem('bitedash_cart_restaurant');
    return saved ? JSON.parse(saved) : null;
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  // Sync to localStorage whenever cart details change
  useEffect(() => {
    localStorage.setItem('bitedash_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem('bitedash_cart_restaurant', JSON.stringify(activeRestaurant));
  }, [activeRestaurant]);

  // Adds an item to the cart
  const addToCart = (item, restaurant) => {
    // Single-restaurant rule check: If the cart has items from another restaurant, return conflict details
    if (activeRestaurant && activeRestaurant.id !== restaurant.id && cartItems.length > 0) {
      return { conflict: true, newRestaurant: restaurant };
    }

    // Initialize active restaurant if not set
    if (!activeRestaurant || cartItems.length === 0) {
      setActiveRestaurant({
        id: restaurant.id,
        name: restaurant.name,
        image: restaurant.image,
        cuisine: restaurant.cuisine
      });
    }

    setCartItems((prevItems) => {
      const existing = prevItems.find((i) => i.id === item.id);
      if (existing) {
        return prevItems.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prevItems, { ...item, quantity: 1 }];
    });

    return { success: true };
  };

  // Decrements item quantity or removes it entirely if quantity drops to 1
  const removeFromCart = (itemId) => {
    setCartItems((prevItems) => {
      const existing = prevItems.find((i) => i.id === itemId);
      if (!existing) return prevItems;

      if (existing.quantity === 1) {
        const remaining = prevItems.filter((i) => i.id !== itemId);
        if (remaining.length === 0) {
          setActiveRestaurant(null);
        }
        return remaining;
      }

      return prevItems.map((i) =>
        i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i
      );
    });
  };

  // Explicitly update item quantity to any absolute number (useful for direct input overrides)
  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      setCartItems((prevItems) => {
        const remaining = prevItems.filter((i) => i.id !== itemId);
        if (remaining.length === 0) {
          setActiveRestaurant(null);
        }
        return remaining;
      });
      return;
    }

    setCartItems((prevItems) =>
      prevItems.map((i) =>
        i.id === itemId ? { ...i, quantity } : i
      )
    );
  };

  // Reset/Empty the cart
  const clearCart = () => {
    setCartItems([]);
    setActiveRestaurant(null);
  };

  // Automatic live sum calculations
  const cartTotal = parseFloat(
    cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0).toFixed(2)
  );
  
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        activeRestaurant,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
