import React, { useState } from 'react';
import { Product, Category } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { X, Image as ImageIcon, AlertCircle, Loader2, Package, ListChecks } from 'lucide-react';
import { cn } from '../lib/utils';
import { supabase } from '../lib/supabase';
import AdminOrders from './AdminOrders';

interface AdminPanelProps {
  onAdd: () => void;
  onClose: () => void;
}

export default function AdminPanel({ onAdd, onClose }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('orders');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: '3D Printing Parts' as Category,
    price: '',
    description: '',
    imageUrl: '',
    imageUrls: '',
    variants: '',
    stockCount: '0'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const categories: Category[] = [
    '3D Printing Parts',
    'VMC Machining Parts',
    '3D Machine',
    'VMC Machine',
    'Filament Shop'
  ];

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name) newErrors.name = 'Product name is required';
    if (!formData.price || isNaN(Number(formData.price))) newErrors.price = 'Valid price is required';
    if (!formData.description) newErrors.description = 'Description is required';
    if (!formData.imageUrl && !formData.imageUrls) newErrors.imageUrl = 'At least one Image URL is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    try {
      if (!supabase) throw new Error('Supabase not configured');

      const secondaryImages = formData.imageUrls ? formData.imageUrls.split('\n').filter(url => url.trim()) : [];
      const allImageUrls = [formData.imageUrl, ...secondaryImages].filter(v => !!v);

      const { error } = await supabase
        .from('products')
        .insert([{
          name: formData.name,
          category: formData.category,
          price: Number(formData.price),
          description: formData.description,
          image_url: formData.imageUrl || secondaryImages[0],
          image_urls: allImageUrls,
          variants: formData.variants ? formData.variants.split(',').map(v => v.trim()) : [],
          stock_count: Number(formData.stockCount)
        }]);

      if (error) throw error;

      onAdd();
      setActiveTab('orders'); // Jump to orders or stay? Maybe stay but clear form.
      setFormData({
        name: '',
        category: '3D Printing Parts' as Category,
        price: '',
        description: '',
        imageUrl: '',
        imageUrls: '',
        variants: '',
        stockCount: '0'
      });
    } catch (err: any) {
      console.warn('Error adding product:', err?.message || String(err));
      setErrors({ submit: err.message || 'Failed to save product' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
        onClick={onClose}
      />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-4xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-8 md:p-10 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between bg-gray-50/50 gap-6">
          <div>
            <h2 className="text-3xl font-black tracking-tight text-gray-900 uppercase">Command Center</h2>
            <p className="text-gray-500 font-medium italic">Advanced engineering management protocol.</p>
          </div>
          
          <div className="flex bg-white p-1 rounded-2xl border border-gray-200">
            <button
              onClick={() => setActiveTab('orders')}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                activeTab === 'orders' ? "bg-black text-white shadow-lg" : "text-gray-400 hover:text-gray-600"
              )}
            >
              <ListChecks className="w-4 h-4" />
              Order Stream
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                activeTab === 'products' ? "bg-black text-white shadow-lg" : "text-gray-400 hover:text-gray-600"
              )}
            >
              <Package className="w-4 h-4" />
              Add Unit
            </button>
          </div>

          <button
            onClick={onClose}
            className="hidden md:flex w-12 h-12 bg-white rounded-full items-center justify-center border border-gray-200 hover:bg-gray-50 shadow-sm"
          >
            <X className="w-6 h-6 text-gray-400" />
          </button>
        </div>

        <div className="p-8 md:p-10 overflow-y-auto custom-scrollbar flex-1">
          {activeTab === 'orders' ? (
            <AdminOrders />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1 uppercase tracking-tight">Product Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Carbon Fiber Bracket"
                    className={cn(
                      "w-full px-5 py-4 rounded-2xl border border-gray-200 outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all font-medium",
                      errors.name && "border-red-400"
                    )}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1 uppercase tracking-tight">Price (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g. 450"
                    className={cn(
                      "w-full px-5 py-4 rounded-2xl border border-gray-200 outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all font-medium font-mono",
                      errors.price && "border-red-400"
                    )}
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1 uppercase tracking-tight">Initial Inventory</label>
                  <input
                    type="number"
                    placeholder="e.g. 10"
                    className="w-full px-5 py-4 rounded-2xl border border-gray-200 outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all font-medium font-mono"
                    value={formData.stockCount}
                    onChange={(e) => setFormData({ ...formData, stockCount: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1 uppercase tracking-tight">Category</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 bg-gray-100 p-1.5 rounded-2xl">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFormData({ ...formData, category: cat })}
                      className={cn(
                        "py-3 px-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all text-center leading-tight",
                        formData.category === cat 
                          ? "bg-white text-black shadow-sm" 
                          : "text-gray-400 hover:text-gray-600 hover:bg-white/50"
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1 uppercase tracking-tight">Product Description</label>
                <textarea
                  placeholder="Describe the material, accuracy, and use cases..."
                  rows={4}
                  className={cn(
                    "w-full px-5 py-4 rounded-2xl border border-gray-200 outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all font-medium resize-none",
                    errors.description && "border-red-400"
                  )}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1 uppercase tracking-tight">Main Showcase Image URL</label>
                  <div className="relative">
                    <input
                      type="url"
                      placeholder="https://[project].supabase.co/storage/v1/object/public/product-images/1.jpg"
                      className={cn(
                        "w-full pl-12 pr-5 py-4 rounded-2xl border border-gray-200 outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all font-medium text-sm",
                        errors.imageUrl && "border-red-400"
                      )}
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    />
                    <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center ml-1">
                    <label className="text-sm font-bold text-gray-700 uppercase tracking-tight italic">Supportive Asset URLs</label>
                    <span className="text-[10px] font-black text-gray-400 uppercase">One URL Per Line</span>
                  </div>
                  <textarea
                    placeholder="https://...image-2.jpg&#10;https://...image-3.jpg"
                    rows={3}
                    className="w-full px-5 py-4 rounded-2xl border border-gray-200 outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all font-medium resize-none text-sm"
                    value={formData.imageUrls}
                    onChange={(e) => setFormData({ ...formData, imageUrls: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1 uppercase tracking-tight">Variants (Comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Nylon, PLA, PETG"
                  className="w-full px-5 py-4 rounded-2xl border border-gray-200 outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all font-medium"
                  value={formData.variants}
                  onChange={(e) => setFormData({ ...formData, variants: e.target.value })}
                />
              </div>

              {(Object.keys(errors).length > 0) && (
                <div className="p-4 bg-red-50 rounded-2xl border border-red-100 flex items-center gap-3 text-red-600 text-sm">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p className="font-bold uppercase tracking-tight">
                    {errors.submit || 'Validation Failure: Check Required Fields'}
                  </p>
                </div>
              )}

              <button
                disabled={loading}
                type="submit"
                className="w-full py-5 bg-black text-white rounded-2xl font-black text-lg hover:bg-gray-800 transition-all shadow-xl shadow-black/10 mt-4 active:scale-95 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  'Deploy This Product'
                )}
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
