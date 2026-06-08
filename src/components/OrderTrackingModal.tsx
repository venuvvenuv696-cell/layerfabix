import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { 
  X, MapPin, Calendar, Package, FileText, Loader2, 
  AlertCircle, RefreshCw, Layers, History, Check
} from 'lucide-react';
import { cn } from '../lib/utils';
import { INITIAL_PRODUCTS } from '../constants';

interface OrderTrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthClick?: () => void;
}

interface TrackingItem {
  id: string;
  type: 'product' | 'file';
  orderId: string; // Printable clean reference identifier
  name: string;
  date: string;
  status: string;
  quantity: number;
  totalPrice?: number;
  imageUrl?: string;
  fileUrls?: string[];
  rawObject: any;
}

// Product Order Stages definition
const productStages = [
  { key: 'pending', display: 'Order Received', desc: 'Processing payment/transit' },
  { key: 'processing', display: 'Processing', desc: 'Slicing & calibration setup' },
  { key: 'printing', display: 'Printing', desc: 'Additive manufacturing active' },
  { key: 'shipped', display: 'Shipped', desc: 'Consignment packaged & shipped' },
  { key: 'delivered', display: 'Delivered', desc: 'Safe delivery completed' }
];

// File Custom blueprint stages definition
const fileStages = [
  { key: 'pending', display: 'File Uploaded', desc: 'Blueprint metadata stored' },
  { key: 'received', display: 'File Received', desc: 'Engineers verified tolerances' },
  { key: 'printing', display: 'Printing', desc: 'Sintering bed queue active' },
  { key: 'printing_completed', display: 'Printing Completed', desc: 'Post-process manual finish' },
  { key: 'shipped', display: 'Shipped', desc: 'Priority post delivery dispatch' },
  { key: 'delivered', display: 'Delivered', desc: 'Handover complete' }
];

export default function OrderTrackingModal({ isOpen, onClose, onAuthClick }: OrderTrackingModalProps) {
  const { user, loading: authLoading } = useAuth();
  
  // Loaded user list
  const [customerOrders, setCustomerOrders] = useState<TrackingItem[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  // Loading authenticated user orders
  const loadAuthenticatedOrders = async (emailAddress: string) => {
    setListLoading(true);
    setListError(null);
    try {
      if (!supabase) throw new Error('Supabase client is not initialized');

      // 1. Fetch standard storefront product orders
      const { data: standardData, error: standardError } = await supabase
        .from('orders')
        .select('*')
        .ilike('email', emailAddress);

      if (standardError) throw standardError;

      // 2. Fetch custom upload orders
      const { data: customData, error: customError } = await supabase
        .from('custom_orders')
        .select('*')
        .ilike('email_reference', emailAddress);

      if (customError) throw customError;

      // Mapped unified rows
      const mappedStandard: TrackingItem[] = (standardData || []).map(o => {
        // Find default image placeholder helper
        const fallbackMatches = INITIAL_PRODUCTS.find(p => p.id === o.product_id || p.name === o.product_name);
        const imgUrl = fallbackMatches?.imageUrl || "https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=800&auto=format&fit=crop";

        return {
          id: o.id,
          type: 'product',
          orderId: `ORD-${o.id.slice(0, 8).toUpperCase()}`,
          name: o.product_name,
          date: o.created_at,
          status: o.status,
          quantity: o.quantity,
          totalPrice: o.total_price,
          imageUrl: imgUrl,
          rawObject: o
        };
      });

      const mappedCustom: TrackingItem[] = (customData || []).map(co => ({
        id: co.id,
        type: 'file',
        orderId: co.order_id,
        name: `${co.service_tier} CNC / 3D Fab`,
        date: co.created_at,
        status: co.status,
        quantity: co.unit_quantity,
        fileUrls: co.file_urls,
        rawObject: co
      }));

      // Sort both combined by creation date descending
      const combined = [...mappedStandard, ...mappedCustom].sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );

      setCustomerOrders(combined);
    } catch (err: any) {
      console.error('Error fetching procurement history:', err);
      setListError(err?.message || 'Error syncing customer ledger log.');
    } finally {
      setListLoading(false);
    }
  };

  // Set up realtime updates for logged-in user
  useEffect(() => {
    if (!supabase) return;
    if (!isOpen) return;

    let ordersChannel: any = null;

    if (user?.email) {
      const email = user.email;
      loadAuthenticatedOrders(email);

      console.log('🔗 Attaching realtime subscription channel for customer email:', email);

      ordersChannel = supabase
        .channel(`sync-customer-ledger-${email.replace(/[^a-zA-Z0-9]/g, '-')}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (payload) => {
          console.log('⚡ Realtime standard orders change detected:', payload);
          const { eventType, new: newRec, old: oldRec } = payload;
          
          if (eventType === 'INSERT' || eventType === 'UPDATE') {
            if (newRec.email && newRec.email.toLowerCase() === email.toLowerCase()) {
              setCustomerOrders(prev => {
                const exists = prev.find(item => item.id === newRec.id);
                const preservedImage = exists?.imageUrl || "https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=800&auto=format&fit=crop";
                
                const item: TrackingItem = {
                  id: newRec.id,
                  type: 'product',
                  orderId: `ORD-${newRec.id.slice(0, 8).toUpperCase()}`,
                  name: newRec.product_name,
                  date: newRec.created_at,
                  status: newRec.status,
                  quantity: newRec.quantity,
                  totalPrice: newRec.total_price,
                  imageUrl: preservedImage,
                  rawObject: newRec
                };

                if (exists) {
                  return prev.map(o => o.id === newRec.id ? item : o);
                } else {
                  return [item, ...prev];
                }
              });
            }
          } else if (eventType === 'DELETE') {
            setCustomerOrders(prev => prev.filter(o => o.id !== oldRec.id));
          }
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'custom_orders' }, (payload) => {
          console.log('⚡ Realtime custom design orders change detected:', payload);
          const { eventType, new: newRec, old: oldRec } = payload;
          
          if (eventType === 'INSERT' || eventType === 'UPDATE') {
            if (newRec.email_reference && newRec.email_reference.toLowerCase() === email.toLowerCase()) {
              setCustomerOrders(prev => {
                const exists = prev.find(item => item.id === newRec.id);
                const item: TrackingItem = {
                  id: newRec.id,
                  type: 'file',
                  orderId: newRec.order_id,
                  name: `${newRec.service_tier} CNC / 3D Fab`,
                  date: newRec.created_at,
                  status: newRec.status,
                  quantity: newRec.unit_quantity,
                  fileUrls: newRec.file_urls,
                  rawObject: newRec
                };

                if (exists) {
                  return prev.map(o => o.id === newRec.id ? item : o);
                } else {
                  return [item, ...prev];
                }
              });
            }
          } else if (eventType === 'DELETE') {
            setCustomerOrders(prev => prev.filter(o => o.id !== oldRec.id));
          }
        })
        .subscribe();
    }

    return () => {
      if (ordersChannel) {
        console.log('🧹 Cleaning up realtime synchronized order tracking channel');
        supabase.removeChannel(ordersChannel);
      }
    };
  }, [user?.email, isOpen]);

  // Status Stepper Sub-component
  const TimelineStepper = ({ type, currentStatus }: { type: 'product' | 'file'; currentStatus: string }) => {
    const stages = type === 'product' ? productStages : fileStages;
    const statusLower = currentStatus?.toLowerCase() || 'pending';
    
    let activeIndex = stages.findIndex(s => s.key === statusLower);
    if (activeIndex === -1) {
      if (statusLower === 'cancelled') activeIndex = -2; // Cancelled
      else if (statusLower === 'received' && type === 'file') activeIndex = 1;
      else if (statusLower === 'printing_completed' && type === 'file') activeIndex = 3;
      else activeIndex = 0; // fallback
    }

    if (activeIndex === -2) {
      return (
        <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-2xl px-4 py-3.5 text-red-600 text-xs font-black uppercase tracking-wider mt-4">
          <AlertCircle className="w-5 h-5 animate-pulse text-red-500 flex-shrink-0" />
          <span>Production Cancelled by Procurement Administrator</span>
        </div>
      );
    }

    return (
      <div className="w-full mt-4">
        {/* Mobile Vertical Timeline */}
        <div className="md:hidden space-y-4 pt-1">
          {stages.map((stage, idx) => {
            const isCompleted = idx <= activeIndex;
            const isActive = idx === activeIndex;
            
            return (
              <div key={stage.key} className="flex gap-4 items-start">
                <div className="flex flex-col items-center">
                  <div className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center border-2 text-[10px] font-black z-10 transition-all",
                    isCompleted 
                      ? "bg-amber-500 border-amber-500 text-black shadow-lg shadow-amber-500/20" 
                      : "bg-white border-zinc-200 text-zinc-400"
                  )}>
                    {isCompleted ? <Check className="w-4 h-4 text-black stroke-[3px]" /> : <span>{idx + 1}</span>}
                  </div>
                  {idx < stages.length - 1 && (
                    <div className={cn(
                      "w-0.5 h-8 my-1 rounded-full",
                      idx < activeIndex ? "bg-amber-500" : "bg-zinc-100"
                    )} />
                  )}
                </div>
                <div className="space-y-0.5 pb-2">
                  <p className={cn(
                    "text-xs font-black uppercase tracking-wider",
                    isCompleted ? "text-zinc-900" : "text-zinc-400",
                    isActive && "text-amber-500 font-bold"
                  )}>
                    {stage.display}
                  </p>
                  <p className="text-[10px] text-zinc-400 font-medium leading-normal">{stage.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Horizontal Timeline */}
        <div className="hidden md:block relative w-full pt-4 pb-2">
          {/* Connection Background Line */}
          <div className="absolute left-[5%] right-[5%] top-[25px] h-0.5 bg-zinc-100 z-0" />
          {/* Completed Progress Line */}
          {activeIndex >= 0 && (
            <motion.div 
              className="absolute left-[5%] top-[25px] h-0.5 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 z-0"
              initial={{ width: 0 }}
              animate={{ width: `${(activeIndex / (stages.length - 1)) * 90}%` }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            />
          )}

          <div className="grid grid-flow-col auto-cols-fr gap-2 relative z-10">
            {stages.map((stage, idx) => {
              const isCompleted = idx <= activeIndex;
              const isActive = idx === activeIndex;
              
              return (
                <div key={stage.key} className="flex flex-col items-center text-center px-1">
                  {/* Stage point */}
                  <motion.div 
                    className={cn(
                      "w-6.5 h-6.5 rounded-full flex items-center justify-center text-[10px] font-black border-2 bg-white transition-all cursor-default",
                      isCompleted 
                        ? "border-amber-500 text-black bg-amber-500 shadow-md shadow-amber-500/25" 
                        : "border-zinc-200 text-zinc-400"
                    )}
                    animate={isActive ? { scale: [1, 1.15, 1] } : {}}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {isCompleted ? (
                      <Check className="w-3.5 h-3.5 stroke-[3px]" />
                    ) : (
                      <span>{idx + 1}</span>
                    )}
                  </motion.div>

                  {/* Info titles */}
                  <div className="mt-2.5 space-y-0.5">
                    <p className={cn(
                      "text-[9.5px] font-black uppercase tracking-wider leading-none",
                      isCompleted ? "text-zinc-900" : "text-zinc-400",
                      isActive && "text-amber-500"
                    )}>
                      {stage.display}
                    </p>
                    <p className="text-[8px] text-zinc-400 font-semibold leading-relaxed truncate max-w-[100px] mx-auto mt-0.5">
                      {stage.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          {/* Overlay Background */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
            onClick={onClose}
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 40 }}
            className="relative w-full max-w-4xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Design header */}
            <div className="p-6 md:p-8 bg-zinc-950 text-white border-b border-zinc-800 flex justify-between items-center relative">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500" />
              <div>
                <h2 className="text-xl md:text-2xl font-black tracking-tight uppercase flex items-center gap-3">
                  <MapPin className="w-5.5 h-5.5 text-amber-500 animate-pulse" />
                  Fab Procurement Telemetry
                </h2>
                <p className="text-xs text-zinc-400 font-medium italic mt-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  Realtime sync actively linked to Supabase streams
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content wrapper */}
            <div className="p-6 md:p-8 overflow-y-auto flex-1 space-y-6 max-h-[70vh]">
              {authLoading ? (
                /* Initial Loading state */
                <div className="text-center py-16 space-y-3">
                  <Loader2 className="w-10 h-10 animate-spin text-amber-500 mx-auto" />
                  <p className="text-xs font-black text-zinc-400 uppercase tracking-widest">Hydrating session...</p>
                </div>
              ) : !user ? (
                /* Sign In Prompt empty state */
                <div className="text-center py-16 px-4 border border-dashed border-zinc-250 rounded-[2.5rem] bg-zinc-50/50 max-w-lg mx-auto my-6">
                  <Package className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
                  <h3 className="text-base font-black text-zinc-900 uppercase tracking-wider">
                    Please login to view your orders
                  </h3>
                  <p className="text-xs text-zinc-400 max-w-sm mx-auto mt-2 leading-relaxed">
                    Access your fabrication telemetry, live 3D print status streams, and full transaction history securely.
                  </p>
                  <button
                    onClick={() => {
                      onClose();
                      if (onAuthClick) onAuthClick();
                    }}
                    className="mt-6 px-8 py-3.5 bg-black hover:bg-zinc-800 text-amber-400 text-xs font-black uppercase tracking-widest rounded-2xl transition-all shadow-xl shadow-amber-500/5 cursor-pointer"
                  >
                    Login Now
                  </button>
                </div>
              ) : listLoading ? (
                /* Loader indicator */
                <div className="text-center py-16 space-y-3">
                  <Loader2 className="w-10 h-10 animate-spin text-amber-500 mx-auto" />
                  <p className="text-xs font-black text-zinc-400 uppercase tracking-widest">Hydrating fab records...</p>
                </div>
              ) : listError ? (
                /* List loader error */
                <div className="p-4 bg-red-50 border border-red-100 text-red-700 rounded-2xl flex items-center gap-3 text-xs font-bold uppercase">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                  <span>{listError}</span>
                </div>
              ) : customerOrders.length === 0 ? (
                /* Perfect empty state once loaded and empty */
                <div className="text-center py-16 border border-dashed border-zinc-150 rounded-[2.5rem] bg-zinc-50/30">
                  <History className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
                  <h3 className="text-sm font-black text-zinc-900 uppercase tracking-widest">No Registered Submissions</h3>
                  <p className="text-xs text-zinc-400 max-w-sm mx-auto mt-2 leading-relaxed">
                    No active checkout orders or custom blueprint specifications are registered under <strong className="text-zinc-650">{user.email}</strong> yet.
                  </p>
                </div>
              ) : (
                /* List of all customer orders */
                <div className="space-y-6">
                  <div className="flex justify-between items-center px-1">
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                      Procurements Registered to {user.email}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => user?.email && loadAuthenticatedOrders(user.email)}
                        disabled={listLoading}
                        className="px-2.5 py-1 rounded-full border border-zinc-250 text-zinc-600 hover:text-black hover:bg-zinc-50 text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw className={cn("w-3 h-3 text-amber-500", listLoading && "animate-spin")} />
                        Reload
                      </button>
                      <span className="bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full text-amber-500 text-[9px] font-black uppercase tracking-widest flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                        {customerOrders.length} active links
                      </span>
                    </div>
                  </div>

                  {customerOrders.map((order) => {
                    const isCustomFile = order.type === 'file';
                    
                    return (
                      <div 
                        key={order.id} 
                        className="bg-white border border-zinc-100 hover:border-zinc-200/80 rounded-[2rem] p-5 md:p-6 shadow-sm hover:shadow-md transition-all flex flex-col gap-5 relative overflow-hidden"
                      >
                        {/* Thin left border indicator */}
                        <div className={cn(
                          "absolute top-0 bottom-0 left-0 w-1 rounded-r-full",
                          order.status === 'delivered' ? "bg-emerald-500" :
                          order.status === 'cancelled' ? "bg-red-400" : "bg-amber-500"
                        )} />

                        {/* Card Header rows */}
                        <div className="flex flex-wrap items-center justify-between gap-3 text-xs pl-1">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[11px] font-mono font-black text-zinc-900 uppercase">
                                {order.orderId}
                              </span>
                              <span className={cn(
                                "px-2 py-0.5 rounded-[4px] text-[8px] font-black uppercase tracking-widest",
                                isCustomFile ? "bg-purple-100 text-purple-700 border border-purple-200" : "bg-blue-100 text-blue-700 border border-blue-200"
                              )}>
                                {isCustomFile ? "CUSTOM FAB" : "STORE CHECKOUT"}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 font-semibold uppercase">
                              <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                              <span>
                                {new Date(order.date).toLocaleDateString(undefined, {
                                  year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                })}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 bg-zinc-900 text-amber-400 px-3 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                            <span>{order.status}</span>
                          </div>
                        </div>

                        {/* Center product content elements */}
                        <div className="flex items-start gap-4 border-t border-zinc-100/60 pt-4 pl-1">
                          {isCustomFile ? (
                            /* Custom CNC grid drawing card preview */
                            <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-zinc-950 border border-zinc-800 flex flex-col items-center justify-center relative overflow-hidden flex-shrink-0 shadow-inner group">
                              <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:6px_6px]" />
                              <Layers className="w-5 h-5 text-amber-500 z-10 transition-transform group-hover:scale-110" />
                              <span className="absolute bottom-1 right-1 px-1 bg-black/60 rounded text-[7px] font-bold text-white uppercase tracking-tight">
                                CAD FILES
                              </span>
                            </div>
                          ) : (
                            /* Standard Store product image */
                            <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl overflow-hidden bg-zinc-50 border border-zinc-100 flex-shrink-0 relative">
                              <img 
                                src={order.imageUrl} 
                                alt={order.name} 
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          )}

                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-black text-zinc-900 truncate uppercase tracking-tight leading-snug">
                              {order.name}
                            </h4>
                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-zinc-400 font-bold mt-1 uppercase">
                              <span>QTY: <strong className="text-zinc-650 font-mono font-bold">{order.quantity} Units</strong></span>
                              {order.totalPrice !== undefined && (
                                <span>PRICE: <strong className="text-amber-600 font-mono font-bold">₹{order.totalPrice.toLocaleString()}</strong></span>
                              )}
                              {isCustomFile && order.fileUrls && (
                                <span className="flex items-center gap-1">
                                  <FileText className="w-3.5 h-3.5 text-zinc-400" />
                                  <span>Blueprint blueprints uploaded ({order.fileUrls.length})</span>
                                </span>
                              )}
                            </div>

                            {/* Custom blueprints download files drawer */}
                            {isCustomFile && order.fileUrls && order.fileUrls.length > 0 && (
                              <div className="flex flex-wrap gap-2 mt-2.5">
                                {order.fileUrls.map((rawUrl, fileIdx) => {
                                  const fileTitle = rawUrl.split('/').pop() || `Drawing-${fileIdx + 1}`;
                                  const { data: { publicUrl } } = supabase!.storage.from('custom-orders').getPublicUrl(rawUrl);
                                  return (
                                    <a
                                      key={fileIdx}
                                      href={publicUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-2.5 py-1 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200/65 rounded-lg text-[8.5px] font-mono text-zinc-500 transition-colors flex items-center gap-1.5 focus:ring-1 focus:ring-amber-500"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <FileText className="w-3 h-3 text-amber-500" />
                                      <span className="truncate max-w-[120px]">{fileTitle}</span>
                                    </a>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Progress status timeline */}
                        <div className="border-t border-zinc-100/60 pt-3 pl-1">
                          <TimelineStepper type={order.type} currentStatus={order.status} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
