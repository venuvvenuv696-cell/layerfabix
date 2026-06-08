import { useState, useEffect } from 'react';
import { supabase, getErrorMessage } from '../lib/supabase';
import { 
  Package, Phone, Mail, MapPin, Clock, CheckCircle2, 
  XCircle, AlertCircle, Loader2, FileText, Settings, 
  Layers, HardHat, Info, Check, RefreshCw, ChevronRight 
} from 'lucide-react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

// Standard Store Front Product Order definition
interface Order {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  address: string;
  city: string;
  country: string;
  product_name: string;
  quantity: number;
  total_price: number;
  status: string;
  created_at: string;
}

// Custom Design File Upload Order definition
interface CustomOrder {
  id: string;
  order_id: string;
  name: string;
  email_reference: string;
  secure_line: string;
  service_tier: string;
  material_grade: string;
  unit_quantity: number;
  technical_brief: string | null;
  file_urls: string[];
  status: string;
  created_at: string;
}

export default function AdminOrders() {
  const [activeTab, setActiveTab] = useState<'product' | 'custom'>('product');
  const [orders, setOrders] = useState<Order[]>([]);
  const [customOrders, setCustomOrders] = useState<CustomOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAllOrders();
  }, []);

  async function fetchAllOrders() {
    try {
      setLoading(true);
      setError(null);
      if (!supabase) throw new Error('Supabase is not configured.');

      // 1. Fetch Standard storefront Product Orders
      const { data: standardData, error: standardError } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (standardError) throw standardError;
      setOrders(standardData || []);

      // 2. Fetch Custom design upload orders
      const { data: customData, error: customError } = await supabase
        .from('custom_orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (customError) throw customError;
      setCustomOrders(customData || []);

    } catch (err: any) {
      console.warn('Operational error loading procurement telemetry streams:', err);
      setError(err?.message || 'Error occurred syncing with Supabase project.');
    } finally {
      setLoading(false);
    }
  }

  // Update Standard Storefront Product Order Status
  const updateProductOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      if (!supabase) return;
      
      const { error: updateError } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (updateError) throw updateError;
      
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      toast.success(`Standard Product Order updated to: "${newStatus}"`);
    } catch (err: any) {
      console.error('Update status failed:', err);
      const isConstraintErr = err?.message?.toLowerCase().includes('constraint') || err?.message?.toLowerCase().includes('check');
      
      if (isConstraintErr) {
        toast.error(
          <div className="space-y-2 p-1">
            <p className="font-extrabold text-xs uppercase tracking-tight text-red-600 flex items-center gap-1">
              <AlertCircle className="w-4 h-4" />
              Database Constraint Restriction
            </p>
            <p className="text-[11px] text-gray-700 leading-normal">
              To enable <strong>"{newStatus}"</strong> status, execute this simple command in your Supabase SQL Editor to release check restrictions:
            </p>
            <pre className="text-[10px] bg-neutral-900 text-amber-500 p-2 rounded-xl font-mono select-all block overflow-x-auto whitespace-pre">
              ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_status_check;
            </pre>
            <p className="text-[9px] text-gray-400">
              Note: Standard statuses ('pending', 'shipped', 'delivered', 'cancelled') persist cleanly out of the box!
            </p>
          </div>,
          { duration: 12000 }
        );
      } else {
        toast.error('Failed to adjust procurement state: ' + getErrorMessage(err));
      }
    }
  };

  // Update Custom Upload Order Status 
  const updateCustomOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      if (!supabase) return;

      const { error: updateError } = await supabase
        .from('custom_orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (updateError) throw updateError;

      setCustomOrders(prev => prev.map(co => co.id === orderId ? { ...co, status: newStatus } : co));
      toast.success(`Custom Upload order updated to: "${newStatus}"`);
    } catch (err: any) {
      toast.error('Failed to adjust custom design status: ' + getErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-amber-500" />
        <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Streaming Procurements...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-red-50 rounded-[2.5rem] border border-red-100 text-center max-w-lg mx-auto">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-black text-red-900 uppercase">Telemetry Link Offline</h3>
        <p className="text-red-600 mt-2 font-medium text-xs md:text-sm">{error}</p>
        <button 
          onClick={fetchAllOrders}
          className="mt-6 px-6 py-3 bg-black hover:bg-neutral-800 text-amber-400 rounded-xl font-black uppercase tracking-widest text-xs transition-colors cursor-pointer"
        >
          Retry Connection Link
        </button>
      </div>
    );
  }

  // Define transition options for Product Orders
  const productStatusOptions = [
    { key: 'pending', display: 'Order Received' },
    { key: 'processing', display: 'Processing' },
    { key: 'printing', display: 'Printing' },
    { key: 'shipped', display: 'Shipped' },
    { key: 'delivered', display: 'Delivered' },
    { key: 'cancelled', display: 'Cancelled' }
  ];

  // Define transition options for Custom Design/File Upload Orders
  const customStatusOptions = [
    { key: 'pending', display: 'File Uploaded' },
    { key: 'received', display: 'File Received' },
    { key: 'printing', display: 'Printing' },
    { key: 'printing_completed', display: 'Printing Completed' },
    { key: 'shipped', display: 'Shipped' },
    { key: 'delivered', display: 'Delivered' },
    { key: 'cancelled', display: 'Cancelled' }
  ];

  return (
    <div className="space-y-6">
      {/* Title & Description */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight flex items-center gap-2">
            <Settings className="w-6 h-6 text-amber-500 animate-[spin_5s_linear_infinite]" />
            Procurement Console
          </h3>
          <p className="text-xs text-gray-400 font-medium italic mt-1">
            Toggle streams to update fabrication queues, post-processing finishes, and real-time tracking telemetry.
          </p>
        </div>
        <button 
          onClick={fetchAllOrders}
          className="p-3 bg-gray-50 hover:bg-gray-100 rounded-xl text-gray-600 transition-colors flex items-center gap-2 text-[10px] font-black uppercase tracking-widest cursor-pointer"
        >
          <RefreshCw className="w-4 h-4 text-amber-500" />
          Poll Database
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100 gap-1 pt-2">
        <button
          onClick={() => setActiveTab('product')}
          className={cn(
            "px-6 py-4.5 font-black uppercase tracking-wider text-[11px] border-b-2 transition-all flex items-center gap-2 cursor-pointer",
            activeTab === 'product'
              ? "border-black text-black bg-gray-50/50"
              : "border-transparent text-gray-400 hover:text-gray-900"
          )}
        >
          <Package className={cn("w-4 h-4", activeTab === 'product' ? "text-amber-500" : "")} />
          Product Orders ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('custom')}
          className={cn(
            "px-6 py-4.5 font-black uppercase tracking-wider text-[11px] border-b-2 transition-all flex items-center gap-2 cursor-pointer",
            activeTab === 'custom'
              ? "border-black text-black bg-gray-50/50"
              : "border-transparent text-gray-400 hover:text-gray-900"
          )}
        >
          <Layers className={cn("w-4 h-4", activeTab === 'custom' ? "text-amber-500" : "")} />
          File Upload Designs ({customOrders.length})
        </button>
      </div>

      {/* Product orders listing */}
      {activeTab === 'product' ? (
        orders.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-gray-150 rounded-[2.5rem] bg-gray-50/30">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">No Standard Orders recorded</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const cleanedStatus = (order.status || 'pending').toLowerCase();
              return (
                <div 
                  key={order.id}
                  className={cn(
                    "bg-white border text-gray-900 rounded-[2rem] p-6 md:p-8 transition-all hover:shadow-xl hover:border-black/5 flex flex-col xl:flex-row gap-8 relative overflow-hidden",
                    cleanedStatus === 'delivered' ? "bg-gray-50/30 font-medium grayscale opacity-80" : ""
                  )}
                >
                  {/* Accent border */}
                  <div className={cn(
                    "absolute top-0 bottom-0 left-0 w-1.5",
                    cleanedStatus === 'delivered' ? "bg-green-500" :
                    cleanedStatus === 'cancelled' ? "bg-red-400" : "bg-amber-500"
                  )} />

                  {/* Left block information */}
                  <div className="flex-1 space-y-6 pl-2">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h4 className="text-xl font-black text-zinc-950 flex items-center gap-2">
                          {order.customer_name}
                        </h4>
                        <div className="flex flex-wrap items-center gap-4 text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">
                          <span className="font-mono">UUID: {order.id}</span>
                          <span className="w-1.5 h-1.5 bg-neutral-200 rounded-full" />
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-zinc-400" />
                            {new Date(order.created_at).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Display Status Badge */}
                      <span className={cn(
                        "px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border",
                        cleanedStatus === 'pending' ? "bg-amber-50 text-amber-600 border-amber-200" :
                        cleanedStatus === 'shipped' ? "bg-blue-50 text-blue-600 border-blue-200" :
                        cleanedStatus === 'delivered' ? "bg-emerald-50 text-emerald-600 border-emerald-200" :
                        cleanedStatus === 'cancelled' ? "bg-red-50 text-red-600 border-red-200" :
                        "bg-neutral-50 text-neutral-600 border-neutral-200"
                      )}>
                        {productStatusOptions.find(o => o.key === cleanedStatus)?.display || order.status}
                      </span>
                    </div>

                    {/* Customer contact coordinates */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold text-gray-600">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span>{order.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span>{order.email || 'No Email'}</span>
                      </div>
                      <div className="col-span-1 md:col-span-2 flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                        <span>{order.address}, {order.city || ''}, {order.country || ''}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right block details and transitions */}
                  <div className="w-full xl:w-96 bg-gray-50 border border-gray-100 p-6 rounded-2xl flex flex-col justify-between">
                    <div>
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Purchased items</p>
                      <div className="p-3 bg-white border border-gray-100 rounded-xl shadow-sm space-y-1">
                        <p className="font-black text-xs text-neutral-900">{order.product_name}</p>
                        <div className="flex justify-between items-center text-[10px] text-gray-500 pt-1 border-t border-gray-100/60 font-bold">
                          <span>Qty: {order.quantity} Units</span>
                          <span className="text-amber-600">₹{order.total_price?.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    {/* Quick States Trigger Selector */}
                    <div className="mt-5 space-y-2">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Adjust Status Stage</p>
                      <div className="grid grid-cols-2 gap-2">
                        {productStatusOptions.map((opt) => {
                          const isActive = cleanedStatus === opt.key;
                          return (
                            <button
                              key={opt.key}
                              onClick={() => updateProductOrderStatus(order.id, opt.key)}
                              className={cn(
                                "py-2 px-3 border rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center justify-between gap-1 transition-all cursor-pointer",
                                isActive 
                                  ? "bg-black text-amber-400 border-black"
                                  : "bg-white hover:bg-amber-50 text-gray-500 hover:text-amber-600 border-gray-250/60"
                              )}
                            >
                              <span>{opt.display}</span>
                              {isActive && <Check className="w-3.5 h-3.5 text-amber-400" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* File upload orders listing */
        customOrders.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-gray-150 rounded-[2.5rem] bg-gray-50/30">
            <Layers className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">No Custom Fabrication submissions recorded</p>
          </div>
        ) : (
          <div className="space-y-6">
            {customOrders.map((order) => {
              const cleanedStatus = (order.status || 'pending').toLowerCase();
              return (
                <div 
                  key={order.id}
                  className={cn(
                    "bg-white border text-gray-900 rounded-[2rem] p-6 md:p-8 transition-all hover:shadow-xl hover:border-black/5 flex flex-col xl:flex-row gap-8 relative overflow-hidden",
                    cleanedStatus === 'delivered' ? "bg-gray-50/30 font-medium grayscale opacity-80" : ""
                  )}
                >
                  {/* Accent border */}
                  <div className={cn(
                    "absolute top-0 bottom-0 left-0 w-1.5",
                    cleanedStatus === 'delivered' ? "bg-green-500" :
                    cleanedStatus === 'cancelled' ? "bg-red-400" : "bg-amber-500"
                  )} />

                  {/* Left block custom design specs */}
                  <div className="flex-1 space-y-6 pl-2">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-black text-amber-500 bg-amber-50 px-2 py-0.5 rounded uppercase tracking-widest border border-amber-200">
                            Custom Upload
                          </span>
                          <span className="text-[9px] font-black text-neutral-400 border border-neutral-200 bg-neutral-50 px-2 py-0.5 rounded uppercase tracking-widest">
                            {order.service_tier}
                          </span>
                        </div>
                        <h4 className="text-xl font-black text-zinc-950 mt-1 flex items-center gap-2">
                          {order.name}
                        </h4>
                        <div className="flex flex-wrap items-center gap-4 text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">
                          <span className="font-mono text-amber-500">REF: {order.order_id}</span>
                          <span className="w-1.5 h-1.5 bg-neutral-200 rounded-full" />
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-zinc-400" />
                            {new Date(order.created_at).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Display Status Badge */}
                      <span className={cn(
                        "px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border",
                        cleanedStatus === 'pending' ? "bg-amber-50 text-amber-600 border-amber-200" :
                        cleanedStatus === 'received' ? "bg-purple-50 text-purple-600 border-purple-200" :
                        cleanedStatus === 'printing' ? "bg-orange-50 text-orange-600 border-orange-200" :
                        cleanedStatus === 'printing_completed' ? "bg-pink-50 text-pink-600 border-pink-200" :
                        cleanedStatus === 'shipped' ? "bg-blue-50 text-blue-600 border-blue-200" :
                        cleanedStatus === 'delivered' ? "bg-emerald-50 text-emerald-600 border-emerald-200" :
                        cleanedStatus === 'cancelled' ? "bg-red-50 text-red-600 border-red-200" :
                        "bg-neutral-50 text-neutral-600 border-neutral-200"
                      )}>
                        {customStatusOptions.find(o => o.key === cleanedStatus)?.display || order.status}
                      </span>
                    </div>

                    {/* Technical details, briefs and files link */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold text-gray-600">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span>Secure Line: {order.secure_line}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span>Email Ref: {order.email_reference}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-amber-500" />
                        <span>Material Grade: <strong className="text-zinc-950 font-bold">{order.material_grade}</strong></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-gray-400" />
                        <span>Batch Size: <strong className="text-zinc-950 font-mono font-bold">{order.unit_quantity} Units</strong></span>
                      </div>

                      {order.technical_brief && (
                        <div className="col-span-1 md:col-span-2 p-3 bg-zinc-50 border border-zinc-100 rounded-xl">
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Technical Brief</p>
                          <p className="text-gray-600 italic leading-relaxed">{order.technical_brief}</p>
                        </div>
                      )}

                      {/* CAD Files URLs list */}
                      {order.file_urls && order.file_urls.length > 0 && (
                        <div className="col-span-1 md:col-span-2 space-y-2">
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Uploaded design blueprints ({order.file_urls.length})</p>
                          <div className="flex flex-wrap gap-2">
                            {order.file_urls.map((rawUrl, i) => {
                              // Generate appropriate download path
                              const fileTitle = rawUrl.split('/').pop() || `CAD-Blueprint-${i + 1}`;
                              // Get public url path
                              const { data: { publicUrl } } = supabase!.storage.from('custom-orders').getPublicUrl(rawUrl);

                              return (
                                <a
                                  key={i}
                                  href={publicUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-3 py-2 bg-neutral-900 hover:bg-amber-500 hover:text-black border border-neutral-800 rounded-xl text-[10px] font-mono text-zinc-300 transition-colors flex items-center gap-2 select-all"
                                >
                                  <FileText className="w-3.5 h-3.5 text-amber-500 hover:text-black" />
                                  <span>{fileTitle.length > 25 ? `${fileTitle.slice(0, 22)}...` : fileTitle}</span>
                                </a>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right block custom design transitions */}
                  <div className="w-full xl:w-96 bg-gray-50 border border-gray-100 p-6 rounded-2xl flex flex-col justify-end">
                    {/* States Selector */}
                    <div className="space-y-2">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Adjust Status Stage</p>
                      <div className="grid grid-cols-2 gap-2">
                        {customStatusOptions.map((opt) => {
                          const isActive = cleanedStatus === opt.key;
                          return (
                            <button
                              key={opt.key}
                              onClick={() => updateCustomOrderStatus(order.id, opt.key)}
                              className={cn(
                                "py-2 px-3 border rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center justify-between gap-1 transition-all cursor-pointer",
                                isActive 
                                  ? "bg-black text-amber-400 border-black"
                                  : "bg-white hover:bg-amber-50 text-gray-500 hover:text-amber-600 border-gray-250/60"
                              )}
                            >
                              <span>{opt.display}</span>
                              {isActive && <Check className="w-3.5 h-3.5 text-amber-400" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}
    </div>
  );
}
