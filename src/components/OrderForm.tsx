import React, { useState } from 'react';
import { Product, Order } from '../types';
import { supabase, cleanProductId } from '../lib/supabase';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

interface OrderFormProps {
  product: Product;
  selectedVariant?: string;
  onSuccess: () => void;
}

export default function OrderForm({ product, selectedVariant, onSuccess }: OrderFormProps) {
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    country: 'India',
    notes: ''
  });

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

    setLoading(true);
    setError(null);

    const orderData = {
      customer_name: formData.name,
      phone: formData.phone,
      email: formData.email || null,
      address: formData.address,
      city: formData.city,
      country: formData.country,
      product_name: product.name,
      product_id: cleanProductId(product.id),
      quantity: quantity,
      total_price: product.price * quantity,
      status: 'pending'
    };

    try {
      if (!supabase) {
        throw new Error('Supabase is not configured.');
      }
      const { error: supabaseError } = await supabase
        .from('orders')
        .insert([orderData]);

      if (supabaseError) throw supabaseError;

      setSuccess(true);
      setTimeout(() => {
        onSuccess();
      }, 3000);
    } catch (err: any) {
      console.warn('Order Error:', err?.message || String(err));
      setError(err.message || 'Failed to place order. Please check your Supabase connection and table permissions.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-2">
          <CheckCircle2 className="w-10 h-10 text-green-600" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900">Order Placed!</h3>
        <p className="text-gray-600 max-w-xs">
          Thank you, {formData.name}. We will contact you soon on {formData.phone} to confirm your delivery details.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700 ml-1 uppercase tracking-tight">Full Name *</label>
          <input
            type="text"
            placeholder="John Doe"
            className={cn(
              "w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all",
              errors.name && "border-red-400 bg-red-50/50"
            )}
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          {errors.name && <p className="text-xs text-red-500 font-bold ml-1">{errors.name}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700 ml-1 uppercase tracking-tight">Phone Number *</label>
          <input
            type="tel"
            placeholder="9876543210"
            className={cn(
              "w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all",
              errors.phone && "border-red-400 bg-red-50/50"
            )}
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
          {errors.phone && <p className="text-xs text-red-500 font-bold ml-1">{errors.phone}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-700 ml-1 uppercase tracking-tight">Email Address (Optional)</label>
        <input
          type="email"
          placeholder="john@example.com"
          className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-700 ml-1 uppercase tracking-tight">Shipping Address *</label>
        <textarea
          placeholder="Street address, apartment, suite, etc."
          rows={3}
          className={cn(
            "w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all resize-none",
            errors.address && "border-red-400 bg-red-50/50"
          )}
          value={formData.address}
          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
        />
        {errors.address && <p className="text-xs text-red-500 font-bold ml-1">{errors.address}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700 ml-1 uppercase tracking-tight">City *</label>
          <input
            type="text"
            placeholder="Pune"
            className={cn(
              "w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all",
              errors.city && "border-red-400 bg-red-50/50"
            )}
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
          />
          {errors.city && <p className="text-xs text-red-500 font-bold ml-1">{errors.city}</p>}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700 ml-1 uppercase tracking-tight">Country</label>
          <input
            type="text"
            readOnly
            className="w-full px-4 py-3 rounded-xl border border-gray-50 bg-gray-50 outline-none text-gray-500"
            value={formData.country}
          />
        </div>
      </div>

      <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
        <h4 className="font-bold text-sm uppercase tracking-wider text-gray-500">Order Summary</h4>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center font-bold hover:bg-gray-100"
            >
              -
            </button>
            <span className="font-bold w-4 text-center">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity(quantity + 1)}
              className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center font-bold hover:bg-gray-100"
            >
              +
            </button>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400 font-bold uppercase tracking-tight">Total (COD)</p>
            <p className="text-2xl font-black">₹{(product.price * quantity).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 rounded-xl border border-red-200 flex items-start gap-3 text-red-600 text-sm overflow-hidden">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="font-bold uppercase tracking-tight text-[10px] mb-1">Database Error</p>
            <p className="font-medium break-words">{error}</p>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-4 bg-black text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-black/10"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Processing Order...
          </>
        ) : (
          'Confirm Order (Cash on Delivery)'
        )}
      </button>
      <p className="text-center text-[10px] text-gray-400 font-bold uppercase tracking-widest">
        Secure Checkout • No Payment Required Now
      </p>
    </form>
  );
}
