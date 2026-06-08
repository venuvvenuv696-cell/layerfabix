import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Upload, FileText, Loader2, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { cn } from '../lib/utils';

interface CustomOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialService?: '3D Printing' | 'VMC Machining';
}

export default function CustomOrderModal({ isOpen, onClose, initialService }: CustomOrderModalProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    serviceType: initialService || '3D Printing',
    material: 'PLA',
    quantity: 1,
    notes: ''
  });

  const materials = {
    '3D Printing': ['PLA', 'ABS', 'PETG', 'Resin', 'Nylon', 'TPU'],
    'VMC Machining': ['Aluminum', 'Steel', 'Stainless Steel', 'Brass', 'Copper', 'Delrin', 'Titanium']
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files ? Array.from(e.target.files) as File[] : [];
    validateAndAddFiles(selectedFiles);
  };

  const validateAndAddFiles = (selectedFiles: File[]) => {
    if (selectedFiles.length === 0) return;

    const allowedExtensions = ['.stl', '.step', '.iges', '.dxf', '.zip', '.sldprt', '.sldasm'];
    const newValidFiles: File[] = [];

    selectedFiles.forEach(file => {
      const fileName = file.name.toLowerCase();
      const isValidExtension = allowedExtensions.some(ext => fileName.endsWith(ext));

      if (!isValidExtension) {
        setError(`Invalid file type: ${file.name}. Only 3D formats and ZIP allowed.`);
        return;
      }

      if (file.size > 50 * 1024 * 1024) {
        setError(`File ${file.name} is too large. Max 50MB per file.`);
        return;
      }
      newValidFiles.push(file);
    });

    if (newValidFiles.length > 0) {
      setFiles(prev => [...prev, ...newValidFiles]);
      setError(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedFiles = e.dataTransfer.files ? Array.from(e.dataTransfer.files) as File[] : [];
    validateAndAddFiles(droppedFiles);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    
    if (files.length === 0) {
      setError('Please upload at least one design file.');
      return;
    }

    if (!supabase) {
      setError('Supabase connection not established.');
      return;
    }

    await processOrder();
  };

  const processOrder = async () => {
    setLoading(true);
    setError(null);

    try {
      const orderId = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      
      // 1. Upload All Files to Storage
      const fileUrls = await Promise.all(
        files.map(async (f) => {
          const fileExt = f.name.split('.').pop();
          const uniqueId = Math.random().toString(36).substring(7);
          const fileName = `${orderId}-${uniqueId}.${fileExt}`;
          const filePath = `orders/${fileName}`;

          const { error: uploadError } = await supabase!.storage
            .from('custom-orders')
            .upload(filePath, f);

          if (uploadError) throw uploadError;
          return filePath;
        })
      );

      // 2. Save Data to Database
      const { error: dbError } = await supabase!.from('custom_orders').insert([
        {
          order_id: orderId,
          name: formData.name,
          email_reference: formData.email,
          secure_line: formData.phone,
          service_tier: formData.serviceType,
          material_grade: formData.material,
          unit_quantity: formData.quantity,
          technical_brief: formData.notes,
          file_urls: fileUrls,
          status: 'pending'
        }
      ]);

      if (dbError) throw dbError;

      // Reset form and files
      setFormData({
        name: '',
        email: '',
        phone: '',
        serviceType: initialService || '3D Printing',
        material: 'PLA',
        quantity: 1,
        notes: ''
      });
      setFiles([]);
      
      // Show success animation
      setSuccess(true);
      
      // Close modal after animation duration
      setTimeout(() => {
        onClose();
        setSuccess(false);
      }, 3000);
      
    } catch (err: any) {
      console.warn('Order Error:', err?.message || String(err));
      setError(err.message || 'Failed to submit design. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 30 }}
          className="relative w-full max-w-2xl bg-[#0a0a0a] border border-amber-500/20 rounded-[2.5rem] overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.8)]"
        >
          {/* Premium Background Elements */}
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-transparent pointer-events-none" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 blur-[100px] pointer-events-none" />

          {/* Header */}
          <div className="p-10 border-b border-amber-500/10 flex items-center justify-between relative bg-black/40 backdrop-blur-md">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-500/80">Concierge Manufacturing</span>
              </div>
              <h2 className="text-3xl font-black text-white tracking-tighter uppercase italic">
                Precision Design <span className="text-amber-500">Suite</span>
              </h2>
            </div>
            <button
              onClick={onClose}
              className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-zinc-500 hover:text-white hover:bg-white/10 transition-all border border-white/5 active:scale-95"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-10 max-h-[70vh] overflow-y-auto custom-scrollbar relative">
            <AnimatePresence mode="wait">
              {success ? (
                <motion.div
                  key="success-screen"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.1 }}
                  className="flex flex-col items-center justify-center py-20 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.2 }}
                    className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mb-8 border border-green-500/20 shadow-[0_0_50px_rgba(34,197,94,0.2)]"
                  >
                    <CheckCircle2 className="w-12 h-12 text-green-500" />
                  </motion.div>
                  <motion.h3
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-3xl font-black text-white mb-4 uppercase italic tracking-tight"
                  >
                    Vault Secured
                  </motion.h3>
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="text-zinc-400 text-xs font-black uppercase tracking-[0.3em]"
                  >
                    Specifications Transmitted Successfully
                  </motion.p>
                </motion.div>
              ) : (
                <form key="order-form" onSubmit={handleSubmit} className="space-y-10">
                  {/* File Upload Area */}
                <div 
                  className={cn(
                    "relative border-2 border-dashed rounded-[2rem] p-10 text-center cursor-pointer transition-all group overflow-hidden",
                    files.length > 0 ? "border-amber-500/50 bg-amber-500/5" : "border-zinc-800 hover:border-amber-500/30 hover:bg-zinc-900/50"
                  )}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                >
                  <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".stl,.step,.iges,.dxf,.zip,.sldprt,.sldasm"
                    multiple
                  />

                  <div className="flex flex-col items-center relative z-10">
                    <div className="w-16 h-16 bg-zinc-900 rounded-[1.2rem] flex items-center justify-center mb-4 group-hover:scale-110 transition-all duration-500 shadow-2xl border border-white/5">
                      <Upload className="w-8 h-8 text-amber-500" />
                    </div>
                    <h4 className="text-base font-bold text-white mb-1 uppercase tracking-tight">Deposit Design Assets</h4>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">STL • STEP • IGES • DXF • ZIP • SW (50MB MAX)</p>
                  </div>
                </div>

                {/* File List */}
                {files.length > 0 && (
                  <div className="space-y-3 mt-4">
                    {files.map((f, i) => (
                      <motion.div 
                        key={`${f.name}-${i}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-4 p-4 bg-zinc-900/50 border border-white/5 rounded-2xl"
                      >
                        <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                          <FileText className="w-5 h-5 text-amber-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-white truncate uppercase tracking-tight">{f.name}</p>
                          <p className="text-[9px] text-amber-500/60 font-black uppercase tracking-widest">{(f.size / (1024 * 1024)).toFixed(2)} MB</p>
                        </div>
                        <button 
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFiles(prev => prev.filter((_, idx) => idx !== i));
                          }}
                          className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white transition-all"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </motion.div>
                    ))}
                    <button 
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-3 border border-dashed border-zinc-800 rounded-xl text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-amber-500 hover:border-amber-500/30 transition-all"
                    >
                      + Add More Files
                    </button>
                  </div>
                )}

                {/* Form Fields Section Label */}
                <div className="flex items-center gap-4">
                  <div className="h-px flex-1 bg-amber-500/10" />
                  <span className="text-[10px] font-black tracking-[0.4em] uppercase text-amber-500/60">Spec Details</span>
                  <div className="h-px flex-1 bg-amber-500/10" />
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                       Full Name
                    </label>
                    <input
                      required
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-6 py-4 text-sm text-white focus:outline-none focus:border-amber-500/50 focus:bg-zinc-900 transition-all font-medium placeholder:text-zinc-700"
                      placeholder="Alexander Pierce"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Email Reference</label>
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-6 py-4 text-sm text-white focus:outline-none focus:border-amber-500/50 focus:bg-zinc-900 transition-all font-medium placeholder:text-zinc-700"
                      placeholder="alexander@vault.luxury"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Secure Line</label>
                    <input
                      required
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-6 py-4 text-sm text-white focus:outline-none focus:border-amber-500/50 focus:bg-zinc-900 transition-all font-medium placeholder:text-zinc-700"
                      placeholder="+91 88888 88888"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Service Tier</label>
                    <select
                      value={formData.serviceType}
                      onChange={(e) => setFormData({ ...formData, serviceType: e.target.value as any })}
                      className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-6 py-4 text-sm text-white focus:outline-none focus:border-amber-500/50 focus:bg-zinc-900 transition-all font-medium appearance-none cursor-pointer"
                    >
                      <option value="3D Printing">Additive Manufacturing (3D)</option>
                      <option value="VMC Machining">Subtractive Precision (VMC)</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Material Grade</label>
                    <select
                      value={formData.material}
                      onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                      className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-6 py-4 text-sm text-white focus:outline-none focus:border-amber-500/50 focus:bg-zinc-900 transition-all font-medium appearance-none cursor-pointer"
                    >
                      {materials[formData.serviceType as keyof typeof materials].map(mat => (
                        <option key={mat} value={mat}>{mat}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Unit Quantity</label>
                    <input
                      required
                      type="number"
                      min="1"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
                      className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-6 py-4 text-sm text-white focus:outline-none focus:border-amber-500/50 focus:bg-zinc-900 transition-all font-medium"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Technical Brief</label>
                    <textarea
                      rows={3}
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-6 py-4 text-sm text-white focus:outline-none focus:border-amber-500/50 focus:bg-zinc-900 transition-all font-medium resize-none placeholder:text-zinc-700"
                      placeholder="Specify micron-level tolerances, surface finishes (Anodized, Sandblasted), or heat treatment requests."
                    />
                  </div>
                </div>

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 bg-red-500/5 border border-red-500/20 rounded-2xl flex items-center gap-4 text-red-500 text-xs font-black uppercase tracking-widest"
                  >
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    {error}
                  </motion.div>
                )}

                <div className="pt-6 border-t border-amber-500/10">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={loading}
                    type="submit"
                    className="w-full h-16 bg-white text-black text-[12px] font-black uppercase tracking-[0.4em] rounded-2xl flex items-center justify-center gap-4 hover:shadow-[0_20px_50px_rgba(255,255,255,0.1)] transition-all disabled:opacity-50 disabled:cursor-not-allowed group shadow-2xl overflow-hidden relative"
                  >
                    {/* Golden Hover Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-500 to-amber-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                    
                    <span className="relative z-10 flex items-center gap-4 group-hover:text-black">
                      {loading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Vaulting Data...
                        </>
                      ) : (
                        <>
                          <Upload className="w-5 h-5" />
                          Transmit Design Specs
                        </>
                      )}
                    </span>
                  </motion.button>
                  <p className="text-center text-[9px] font-black text-amber-500/50 mt-6 uppercase tracking-[0.3em]">
                    End-to-End Encrypted Engineering Submission
                  </p>
                </div>
              </form>
            )}
          </AnimatePresence>
        </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
