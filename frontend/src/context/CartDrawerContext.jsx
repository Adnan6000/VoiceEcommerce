import React, { createContext, useContext, useState } from 'react';

const CartDrawerContext = createContext();

export const CartDrawerProvider = ({ children }) => {
  const [isCartOpen, setIsCartOpen] = useState(false);
  return (
    <CartDrawerContext.Provider value={{ isCartOpen, setIsCartOpen }}>
      {children}
    </CartDrawerContext.Provider>
  );
};

export const useCartDrawer = () => useContext(CartDrawerContext);
