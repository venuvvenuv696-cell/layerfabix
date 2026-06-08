import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, getErrorMessage } from '../lib/supabase';
import { toast } from 'sonner';
import { useAuth } from './AuthContext';

export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  product_name: string;
  price: number;
  quantity: number;
  image_url: string;
  created_at: string;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: any, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: string, newQuantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  totalItems: number;
  totalPrice: number;
  loading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const userId = user?.id;

  // Fetch cart items when userId changes
  const fetchCartItems = useCallback(async () => {
    if (!userId || !supabase) {
      setCartItems([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCartItems(data || []);
    } catch (error: any) {
      console.warn('Error fetching cart:', error?.message || String(error));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchCartItems();
  }, [fetchCartItems]);

  const addToCart = async (product: any, quantity: number = 1) => {
    if (!userId) {
      throw new Error('AUTH_REQUIRED');
    }

    if (!supabase) return;

    try {
      // Check if item already exists
      const existingItem = cartItems.find(item => item.product_id === product.id);

      if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;
        const { error } = await supabase
          .from('cart_items')
          .update({ quantity: newQuantity })
          .eq('id', existingItem.id);

        if (error) throw error;
        toast.success(`Updated ${product.name} quantity`);
      } else {
        const { error } = await supabase
          .from('cart_items')
          .insert({
            user_id: userId,
            product_id: product.id,
            product_name: product.name,
            price: product.price,
            quantity: quantity,
            image_url: product.imageUrl || (product.imageUrls && product.imageUrls[0]) || product.image_url || (product.image_urls && product.image_urls[0])
          });

        if (error) throw error;
        toast.success(`Security payload: ${product.name} added to cart`);
      }
      
      await fetchCartItems();
    } catch (error: any) {
      if (error?.message !== 'AUTH_REQUIRED') {
        toast.error('Failed to sync item: ' + getErrorMessage(error));
      }
      throw error;
    }
  };

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    if (!supabase) return;

    try {
      const { error } = await supabase
        .from('cart_items')
        .update({ quantity: newQuantity })
        .eq('id', itemId);

      if (error) throw error;
      setCartItems(prev => prev.map(item => item.id === itemId ? { ...item, quantity: newQuantity } : item));
    } catch (error: any) {
      toast.error('Failed to update quantity');
    }
  };

  const removeFromCart = async (itemId: string) => {
    if (!supabase) return;

    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('id', itemId);

      if (error) throw error;
      setCartItems(prev => prev.filter(item => item.id !== itemId));
      toast.success('Item removed from cart');
    } catch (error: any) {
      toast.error('Failed to remove item');
    }
  };

  const clearCart = async () => {
    if (!userId || !supabase) return;

    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', userId);

      if (error) throw error;
      setCartItems([]);
    } catch (error: any) {
      toast.error('Failed to clear cart');
    }
  };

  const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const totalPrice = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{ 
      cartItems, 
      addToCart, 
      updateQuantity, 
      removeFromCart, 
      clearCart,
      totalItems,
      totalPrice,
      loading
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
