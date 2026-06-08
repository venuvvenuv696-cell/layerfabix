import React, { useState } from 'react';
import { useCart, CartItem } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { supabase, cleanProductId } from '../lib/supabase';
import { Loader2, CheckCircle2, AlertCircle, ShoppingBag, ArrowLeft } from 'lucide-react';
import { cn } from '../lib/utils';
import { Product } from '../types';

interface CheckoutFormProps {
  onBack: () => void;
  onSuccess: () => void;
  directProduct?: Product | null;
}

export default function CheckoutForm({ onBack, onSuccess, directProduct }: CheckoutFormProps) {
  const { cartItems, totalPrice: cartTotalPrice, totalItems: cartTotalItems, clearCart } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // If directProduct is provided, we only buy that ONE item (quantity 1)
  const isDirectPurchase = !!directProduct;
  const itemsToBuy: Partial<CartItem>[] = isDirectPurchase 
    ? [{ 
        id: 'direct', 
        product_id: directProduct.id, 
        product_name: directProduct.name, 
        price: directProduct.price, 
        quantity: 1, 
        image_url: directProduct.imageUrl 
      }] 
    : cartItems;

  const totalPrice = isDirectPurchase ? (directProduct?.price || 0) : cartTotalPrice;
  const totalItemsCount = isDirectPurchase ? 1 : cartTotalItems;

  const [formData, setFormData] = useState({
    name: user?.user_metadata?.full_name || '',
    phone: '',
    email: user?.email || '',
    address: '',
    city: '',
    country: 'India'
  });

  React.useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: prev.name || user?.user_metadata?.full_name || '',
        email: prev.email || user?.email || ''
      }));
    }
  }, [user]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.phone) newErrors.phone = 'Phone number is required';
    else if (!/^\d{10}$/.test(formData.phone)) newErrors.phone = 'Please enter a valid 10-digit phone number';
    if (!formData.address) newErrors.address = 'Address is required';
    if (!formData.city) newErrors.city = 'City is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (itemsToBuy.length === 0) {
      setError('No items to procure.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (!supabase) {
        throw new Error('Supabase is not configured.');
      }

      // Prepare order rows - REMOVED 'notes' column
      const orderRows = itemsToBuy.map(item => ({
        customer_name: formData.name,
        phone: formData.phone,
        email: formData.email || null,
        address: formData.address,
        city: formData.city,
        country: formData.country,
        product_name: item.product_name,
        product_id: cleanProductId(item.product_id),
        quantity: item.quantity || 1,
        total_price: (item.price || 0) * (item.quantity || 1),
        status: 'pending'
      }));

      const { error: supabaseError } = await supabase
        .from('orders')
        .insert(orderRows);

      if (supabaseError) throw supabaseError;

      // Only clear cart if this was a cart checkout
      if (!isDirectPurchase) {
        await clearCart();
      }
      
      setSuccess(true);
      setTimeout(() => {
        onSuccess();
      }, 3000);
    } catch (err: any) {
      console.warn('Checkout Error:', err?.message || String(err));
      setError(err.message || 'Failed to place order.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8 space-y-6">
        <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center shadow-xl shadow-green-500/20">
          <CheckCircle2 className="w-12 h-12 text-white" />
        </div>
        <div>
          <h3 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">Order Synchronized</h3>
          <p className="text-gray-400 font-medium max-w-sm mt-3">
            Thank you, {formData.name}. Your procurement request has been logged. We will initiate contact on {formData.phone} shortly.
          </p>
        </div>
        <button 
          onClick={onSuccess}
          className="px-8 py-4 bg-black text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-black/10"
        >
          Return to Hub
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Form Section */}
        <div className="flex-1 space-y-8">
          <div className="space-y-2">
            <button 
              onClick={onBack}
              className="flex items-center gap-2 text-gray-400 hover:text-black transition-colors font-black text-[10px] uppercase tracking-widest mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Return {isDirectPurchase ? 'to Item' : 'to Bag'}
            </button>
            <h1 className="text-4xl font-black tracking-tighter text-gray-900 uppercase">Finalize Procurement</h1>
            <p className="text-gray-400 font-medium italic">Enter logistical details for component delivery.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 border border-gray-100 rounded-[3rem] shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name *</label>
                <input
                  type="text"
                  placeholder="Receiver Name"
                  className={cn(
                    "w-full px-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 outline-none focus:ring-2 focus:ring-black focus:bg-white transition-all font-bold text-sm",
                    errors.name && "border-red-400 bg-red-50/50"
                  )}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Contact Channel *</label>
                <input
                  type="tel"
                  placeholder="10-digit Mobile"
                  className={cn(
                    "w-full px-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 outline-none focus:ring-2 focus:ring-black focus:bg-white transition-all font-bold text-sm",
                    errors.phone && "border-red-400 bg-red-50/50"
                  )}
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Communication Email</label>
              <input
                type="email"
                placeholder="system@example.com"
                className="w-full px-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 outline-none focus:ring-2 focus:ring-black focus:bg-white transition-all font-bold text-sm"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Deployment Address *</label>
              <textarea
                placeholder="Full shipping coordinates"
                rows={3}
                className={cn(
                  "w-full px-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 outline-none focus:ring-2 focus:ring-black focus:bg-white transition-all font-bold text-sm resize-none",
                  errors.address && "border-red-400 bg-red-50/50"
                )}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">City *</label>
                <input
                  type="text"
                  placeholder="Hub Location"
                  className={cn(
                    "w-full px-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 outline-none focus:ring-2 focus:ring-black focus:bg-white transition-all font-bold text-sm",
                    errors.city && "border-red-400 bg-red-50/50"
                  )}
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Region</label>
                <input
                  type="text"
                  readOnly
                  className="w-full px-4 py-4 rounded-2xl border border-gray-50 bg-gray-100 outline-none text-gray-400 font-bold text-sm"
                  value={formData.country}
                />
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 rounded-2xl border border-red-100 flex items-start gap-3 text-red-600 text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <p className="font-bold flex-1">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-6 bg-black text-white rounded-[2rem] font-black text-lg uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 shadow-xl shadow-black/10 group flex items-center justify-center gap-3"
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Synchronizing...
                </>
              ) : (
                <>
                  Confirm Procurement
                  <CheckCircle2 className="w-6 h-6 group-hover:scale-110 transition-transform" />
                </>
              )}
            </button>
            <p className="text-center text-[10px] text-gray-300 font-black uppercase tracking-[0.3em]">
              Verified Channel • Cash on Delivery
            </p>
          </form>
        </div>

        {/* Sidebar Summary */}
        <div className="lg:w-80 flex-shrink-0">
          <div className="bg-gray-50 border border-gray-100 rounded-[3rem] p-8 space-y-6 sticky top-24">
            <h3 className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-amber-500" />
              Selection
            </h3>
            
            <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
              {itemsToBuy.map((item) => (
                <div key={item.id} className="flex gap-4 items-center">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-white border border-gray-100 flex-shrink-0">
                    <img src={item.image_url || ''} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-black text-gray-900 truncate uppercase mt-0.5">{item.product_name}</p>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      {item.quantity} Unit{item.quantity > 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-6 border-t border-gray-200 space-y-3">
              <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase tracking-widest">
                <span>Total Units</span>
                <span className="text-gray-900">{totalItemsCount}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-gray-900 uppercase tracking-tight pt-2">
                <span>Procurement Sum</span>
                <span className="text-amber-600">₹{totalPrice.toLocaleString()}</span>
              </div>
            </div>

            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
               <p className="text-[9px] font-black text-amber-800 uppercase leading-relaxed tracking-wider">
                Industrial hardware items require verification. Our logistics team will call you to confirm deployment specifications.
               </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
