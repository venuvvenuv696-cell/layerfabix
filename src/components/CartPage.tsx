import React, { useEffect } from 'react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Trash2, Plus, Minus, ArrowLeft, ShieldCheck, Zap, Package } from 'lucide-react';
import { cn } from '../lib/utils';

interface CartPageProps {
  onBack: () => void;
  onCheckout: () => void;
}

export default function CartPage({ onBack, onCheckout }: CartPageProps) {
  const { cartItems, updateQuantity, removeFromCart, totalPrice, totalItems, loading } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      onBack();
    }
  }, [user, loading, onBack]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8">
        <div className="w-12 h-12 border-4 border-black border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-gray-400 font-black uppercase tracking-[0.2em] text-xs">Syncing Procurement Cache...</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Left: Cart Items */}
        <div className="flex-[2] space-y-8">
          <div className="flex items-center justify-between pb-8 border-b border-gray-100">
            <div>
              <h1 className="text-4xl font-black tracking-tighter text-gray-900 uppercase">Procurement Bag</h1>
              <p className="text-gray-400 font-medium italic mt-1">Review your technical selection before finalization.</p>
            </div>
            <button 
              onClick={onBack}
              className="flex items-center gap-2 px-6 py-3 bg-gray-100 hover:bg-black hover:text-white rounded-2xl transition-all font-black text-[10px] uppercase tracking-widest group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Catalogue
            </button>
          </div>

          {cartItems.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="py-32 flex flex-col items-center justify-center text-center space-y-6 bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-200"
            >
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-xl border border-gray-100">
                <ShoppingBag className="w-10 h-10 text-gray-200" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Empty Inventory</h3>
                <p className="text-gray-400 font-medium max-w-xs mx-auto mt-2 italic">
                  Your procurement bag is currently devoid of components. Start adding to build your project.
                </p>
              </div>
              <button 
                onClick={onBack}
                className="px-8 py-4 bg-black text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-black/10"
              >
                Explore Components
              </button>
            </motion.div>
          ) : (
            <div className="space-y-6">
              <AnimatePresence mode="popLayout">
                {cartItems.map((item) => (
                  <motion.div 
                    layout
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col sm:flex-row gap-6 p-6 bg-white border border-gray-100 rounded-[2.5rem] hover:shadow-xl transition-all group"
                  >
                    {/* Image */}
                    <div className="w-full sm:w-40 aspect-square rounded-[1.5rem] overflow-hidden bg-gray-50 flex-shrink-0 relative">
                      <img 
                        src={item.image_url} 
                        alt={item.product_name} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 flex flex-col justify-between py-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Component Asset</span>
                          </div>
                          <h4 className="text-xl font-black text-gray-900 tracking-tight">{item.product_name}</h4>
                        </div>
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="p-3 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-end justify-between gap-4 mt-6">
                        <div className="flex items-center bg-gray-100 p-1.5 rounded-2xl gap-1">
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-10 h-10 flex items-center justify-center bg-white rounded-xl shadow-sm hover:bg-black hover:text-white transition-all disabled:opacity-50"
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-12 text-center font-black text-sm">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-10 h-10 flex items-center justify-center bg-white rounded-xl shadow-sm hover:bg-black hover:text-white transition-all"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        
                        <div className="text-right">
                          <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Unit Price: ₹{item.price.toLocaleString()}</p>
                          <p className="text-2xl font-black text-black">₹{(item.price * item.quantity).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Right: Summary */}
        <div className="lg:w-96 flex-shrink-0">
          <div className="bg-zinc-950 text-white rounded-[3rem] p-8 md:p-10 sticky top-24 shadow-2xl shadow-black/20 overflow-hidden group">
            {/* Background Accents */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-[80px] -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 blur-[40px] translate-y-1/2 -translate-x-1/2" />
            
            <div className="relative z-10 space-y-8">
              <div>
                <h3 className="text-2xl font-black uppercase tracking-tight mb-2">Finalization</h3>
                <p className="text-zinc-500 font-medium italic text-sm">Review technical sum and logistical requirements.</p>
              </div>

              <div className="space-y-4 pt-8 border-t border-white/5">
                <div className="flex justify-between text-sm font-bold uppercase tracking-widest text-zinc-400">
                  <span>Subtotal ({totalItems} units)</span>
                  <span className="text-white">₹{totalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm font-bold uppercase tracking-widest text-zinc-400">
                  <span>Logistics/Shipping</span>
                  <span className="text-green-500">CALCULATED AT NEXT STEP</span>
                </div>
                <div className="flex justify-between text-sm font-bold uppercase tracking-widest text-zinc-400">
                  <span>GST (Estimated)</span>
                  <span className="text-white">₹{Math.floor(totalPrice * 0.18).toLocaleString()}</span>
                </div>
              </div>

              <div className="pt-8 border-t border-white/10">
                <div className="flex justify-between items-end mb-8">
                  <span className="text-xs font-black uppercase tracking-[0.3em] text-zinc-500">Estimate Total</span>
                  <span className="text-4xl font-black tracking-tighter">₹{(totalPrice + Math.floor(totalPrice * 0.18)).toLocaleString()}</span>
                </div>

                <button 
                  onClick={onCheckout}
                  disabled={cartItems.length === 0}
                  className="w-full py-6 bg-white text-black rounded-[2rem] font-black text-lg uppercase tracking-widest hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 shadow-[0_0_30px_rgba(255,255,255,0.1)]"
                >
                  Initiate Checkout
                </button>
              </div>

              <div className="space-y-4 pt-8">
                <div className="flex items-center gap-3 text-zinc-500">
                  <ShieldCheck className="w-5 h-5 text-green-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Verified Procurement Channel</span>
                </div>
                <div className="flex items-center gap-3 text-zinc-500">
                  <Package className="w-5 h-5" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Industrial Grade Packaging</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
