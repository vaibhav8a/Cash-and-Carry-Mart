import React, { createContext, useState, useContext } from 'react';
import { cartAPI } from '../services/api';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  // Simple add to cart function
  const addToCart = async (productId, quantity = 1) => {
    try {
      console.log('🛒 CartContext: Adding to cart:', productId, 'quantity:', quantity);

      setLoading(true);

      const response = await cartAPI.add(productId, quantity);
      console.log('📡 Cart API response:', response);

      if (response && response.data && response.data.success) {
        console.log('✅ Successfully added to cart via API');

        // Update local cart state
        const existingItemIndex = cart.findIndex(item => item.product_id === productId);

        if (existingItemIndex >= 0) {
          // Item exists, update quantity
          const updatedCart = [...cart];
          updatedCart[existingItemIndex].quantity += quantity;
          setCart(updatedCart);
          console.log('📦 Updated existing item quantity');
        } else {
          // New item, add to cart with price
          const newItem = {
            product_id: productId,
            quantity,
            price: 9.99, // Default price - will be updated from product data
            cart_item_id: Date.now(),
            added_at: new Date().toISOString()
          };
          setCart([...cart, newItem]);
          console.log('📦 Added new item to cart with price:', newItem.price);
        } console.log('🛒 Current cart:', cart);
        return { success: true };
      } else {
        console.error('❌ Cart API returned error:', response);
        return { success: false, message: 'Failed to add to cart' };
      }
    } catch (error) {
      console.error('💥 Add to cart error:', error);
      return { success: false, message: error.message || 'Network error' };
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = (itemId) => {
    console.log('🗑️ Removing from cart:', itemId);
    setCart(cart.filter(item => item.cart_item_id !== itemId));
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
      return;
    }

    setCart(cart.map(item =>
      item.cart_item_id === itemId
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const clearCart = () => {
    console.log('🗑️ Clearing cart');
    setCart([]);
  };

  const getCartCount = () => {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    console.log('🔢 Cart count:', count);
    return count;
  };

  const getCartTotal = () => {
    const total = cart.reduce((total, item) => {
      const itemPrice = item.price || 9.99; // Default price if not set
      const itemQuantity = item.quantity || 1;
      return total + (itemPrice * itemQuantity);
    }, 0);
    console.log('🧮 Cart total calculated:', total);
    return total;
  };

  console.log('🛒 CartContext render - cart items:', cart.length);

  return (
    <CartContext.Provider value={{
      cart,
      loading,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getCartCount,
      getCartTotal
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export default CartContext;