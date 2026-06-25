import { createSlice } from '@reduxjs/toolkit';

const loadCartFromStorage = () => {
  try {
    const serialized = localStorage.getItem('cartItems');
    if (serialized === null) return [];
    return JSON.parse(serialized);
  } catch (e) {
    console.error("Could not load cart", e);
    return [];
  }
};

const saveCartToStorage = (cartItems) => {
  try {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
  } catch (e) {
    console.error("Could not save cart", e);
  }
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    cartItems: loadCartFromStorage(),
    coupon: null, // Stores { code, type, value, discountAmount }
  },
  reducers: {
    addToCart: (state, action) => {
      const item = action.payload;
      // Use composite key for variant tracking
      const compositeId = `${item._id}-${item.selectedColor || 'default'}-${item.selectedSize || 'default'}`;
      item.cartItemId = compositeId;

      const existItem = state.cartItems.find((x) => x.cartItemId === compositeId);
      
      if (existItem) {
        // If same variant exists, just increase quantity
        existItem.quantity += item.quantity || 1;
      } else {
        state.cartItems.push(item);
      }
      saveCartToStorage(state.cartItems);
    },
    removeFromCart: (state, action) => {
      // payload is now the cartItemId
      state.cartItems = state.cartItems.filter((x) => x.cartItemId !== action.payload);
      saveCartToStorage(state.cartItems);
    },
    updateQuantity: (state, action) => {
      const { cartItemId, quantity } = action.payload;
      const existItem = state.cartItems.find((x) => x.cartItemId === cartItemId);
      if (existItem) {
        existItem.quantity = Math.max(1, quantity);
      }
      saveCartToStorage(state.cartItems);
    },
    setCoupon: (state, action) => {
      state.coupon = action.payload;
    },
    clearCoupon: (state) => {
      state.coupon = null;
    },
    clearCart: (state) => {
      state.cartItems = [];
      state.coupon = null;
      localStorage.removeItem('cartItems');
    }
  }
});

export const { addToCart, removeFromCart, updateQuantity, setCoupon, clearCoupon, clearCart } = cartSlice.actions;
export default cartSlice.reducer;