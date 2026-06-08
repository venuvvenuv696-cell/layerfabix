import { useState, useEffect } from 'react';
import { Product } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowLeft, ShieldCheck, Box, Zap, ShoppingCart, CreditCard, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { useCart } from '../contexts/CartContext';
import { supabase } from '../lib/supabase';

import OrderForm from './OrderForm';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onBuyNow?: (product: Product) => void;
  onAuthRequired?: () => void;
}

export default function ProductModal({ product, onClose, onBuyNow, onAuthRequired }: ProductModalProps) {
  const { addToCart } = useCart();
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    product?.variants?.[0]
  );
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  useEffect(() => {
    if (!product || !supabase) {
      setReviews([]);
      return;
    }
    
    async function fetchReviews() {
      try {
        setReviewsLoading(true);
        const { data, error } = await supabase
          .from('product_reviews')
          .select('*')
          .eq('product_id', product.id);
          
        if (error) throw error;
        setReviews(data || []);
      } catch (err) {
        console.warn('Failed to fetch reviews:', err);
        setReviews([]);
      } finally {
        setReviewsLoading(false);
      }
    }
    
    fetchReviews();
  }, [product?.id]);

  if (!product) return null;

  const handleAddToCart = async () => {
    try {
      await addToCart(product);
    } catch (error: any) {
      if (error.message === 'AUTH_REQUIRED' && onAuthRequired) {
        onAuthRequired();
      }
    }
  };

  const handleBuyNow = async () => {
    if (onBuyNow && product) {
      onBuyNow(product);
      onClose();
    }
  };

  const images = (product.imageUrls && product.imageUrls.length > 0 
    ? product.imageUrls 
    : [product.imageUrl]).filter(url => url && url.trim() !== "");

  const isMachine = product.category === '3D Machine' || product.category === 'VMC Machine';

  const handleDragEnd = (e: any, { offset, velocity }: any) => {
    const swipe = offset.x;
    if (swipe < -50) {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    } else if (swipe > 50) {
      setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
          onClick={onClose}
        />
        
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 50 }}
          className={cn(
            "relative w-full h-full md:h-auto md:max-h-[90vh] md:max-w-5xl rounded-none md:rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col md:flex-row border-0 md:border transition-all duration-500",
            isMachine 
              ? "bg-[#0a0a0a] border-amber-500/20 shadow-[0_50px_100px_rgba(245,158,11,0.2)]" 
              : "bg-white border-gray-100 shadow-2xl"
          )}
        >
          {/* Close Button Mob */}
          <button
            onClick={onClose}
            className={cn(
              "md:hidden absolute top-4 right-4 z-20 w-9 h-9 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-90",
              isMachine ? "bg-white text-black" : "bg-black/90 text-white"
            )}
          >
            <X className="w-5 h-5" />
          </button>

          {/* Left: Image / Intro */}
          <div className={cn(
            "w-full h-[40vh] md:h-auto md:w-1/2 p-4 md:p-6 flex flex-col justify-center overflow-hidden relative group flex-shrink-0",
            isMachine ? "bg-black/50" : "bg-gray-50",
            showOrderForm ? "hidden md:flex" : "flex"
          )}>
            {/* Background elements for Machine */}
            {isMachine && (
              <div className="absolute inset-0 opacity-10 pointer-events-none">
                <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #f59e0b 1px, transparent 0)', backgroundSize: '24px 24px' }} />
              </div>
            )}

            <motion.div
              layoutId={`product-image-${product.id}`}
              className={cn(
                "relative h-full w-full max-h-[34vh] md:max-h-none md:aspect-square rounded-2xl md:rounded-[2rem] overflow-hidden shadow-2xl touch-none mx-auto",
                isMachine ? "border-2 border-amber-500/10" : ""
              )}
            >
              <AnimatePresence mode="wait">
                {images[currentImageIndex] ? (
                  <motion.img
                    key={currentImageIndex}
                    src={images[currentImageIndex]}
                    alt={product.name}
                    initial={{ opacity: 0, scale: 1.1 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.5 }}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.2}
                    onDragEnd={handleDragEnd}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-[3s] group-hover:scale-110"
                  />
                ) : (
                  <div className={cn(
                    "w-full h-full flex flex-col items-center justify-center gap-4",
                    isMachine ? "bg-black text-amber-500/20" : "bg-gray-100 text-gray-300"
                  )}>
                    <Box className="w-16 h-16" />
                    <span className="text-xs font-black uppercase tracking-[0.2em]">Documentation Missing</span>
                  </div>
                )}
              </AnimatePresence>

              {isMachine && (
                <div className="absolute inset-0 bg-gradient-to-t from-amber-500/20 via-transparent to-transparent pointer-events-none" />
              )}

              {/* Carousel Arrows */}
              {images.length > 1 && (
                <>
                  <div className="absolute inset-x-4 sm:inset-x-6 top-1/2 -translate-y-1/2 flex justify-between z-10 pointer-events-none">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(prev => (prev - 1 + images.length) % images.length); }}
                      className="w-9 h-9 md:w-12 md:h-12 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-amber-500 hover:text-black transition-all border border-white/10 pointer-events-auto shadow-md"
                    >
                      <ArrowLeft className="w-5 h-5 md:w-6 md:h-6" />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(prev => (prev + 1) % images.length); }}
                      className="w-9 h-9 md:w-12 md:h-12 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-amber-500 hover:text-black transition-all border border-white/10 pointer-events-auto shadow-md"
                    >
                      <ArrowLeft className="w-5 h-5 md:w-6 md:h-6 rotate-180" />
                    </button>
                  </div>

                  {/* Image Count Indicator */}
                  <div className="absolute bottom-4 right-4 sm:bottom-8 sm:right-8 px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-full text-[9px] sm:text-[10px] font-black text-white uppercase tracking-widest z-20 shadow-sm">
                    {currentImageIndex + 1} / {images.length}
                  </div>

                  {/* Thumbnails */}
                  <div className="absolute bottom-4 left-4 sm:bottom-8 sm:left-8 flex gap-1.5 z-10">
                    {images.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(idx); }}
                        className={cn(
                          "h-1 rounded-full transition-all duration-300",
                          idx === currentImageIndex ? "w-8 bg-amber-500" : "w-1.5 bg-white/40"
                        )}
                      />
                    ))}
                  </div>
                </>
              )}
            </motion.div>
            
            {!showOrderForm && (
              <div className="mt-4 space-y-2 hidden md:block relative z-10">
                <div className={cn(
                  "flex items-center gap-3",
                  isMachine ? "text-amber-500/60" : "text-gray-400"
                )}>
                  <Box className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">{product.category} COLLECTION</span>
                </div>
                <div className={cn(
                  "flex items-center gap-3",
                  isMachine ? "text-amber-500/60" : "text-gray-400"
                )}>
                  <ShieldCheck className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">Verified Engineering Standards</span>
                </div>
              </div>
            )}
          </div>

          {/* Right: Content */}
          <div className={cn(
            "w-full flex-1 overflow-y-auto custom-scrollbar relative",
            showOrderForm ? "md:w-full" : "md:w-1/2",
            isMachine ? "text-white" : "text-gray-900"
          )}>
            <div className="p-5 md:p-14">
              {isMachine && !showOrderForm && (
                <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 blur-[80px] -translate-y-1/2 translate-x-1/2" />
              )}

              <div className="space-y-6 md:space-y-10 group">
                {!showOrderForm ? (
                  <>
                    <div>
                      <button
                        onClick={onClose}
                        className={cn(
                          "hidden md:flex absolute top-10 right-10 w-12 h-12 rounded-full items-center justify-center transition-all active:scale-95",
                          isMachine 
                            ? "bg-white/5 border border-white/10 text-zinc-500 hover:text-white hover:bg-white/10" 
                            : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                        )}
                      >
                        <X className="w-6 h-6" />
                      </button>
                      
                      <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className={cn(
                          "inline-flex items-center gap-2 px-3 py-1 md:px-4 md:py-1.5 rounded-full text-[8px] md:text-[9px] font-black uppercase tracking-[0.3em] mb-4 md:mb-6 border",
                          isMachine 
                            ? "bg-amber-500/10 text-amber-500 border-amber-500/20" 
                            : "bg-zinc-950 text-white border-zinc-800"
                        )}
                      >
                        <Zap className={cn("w-3 h-3", isMachine ? "fill-amber-500" : "fill-white")} />
                        Technical Specifications
                      </motion.div>

                      <h2 className={cn(
                        "text-2xl md:text-5xl font-black tracking-tight mb-4 md:mb-6 leading-tight",
                        isMachine ? "text-white" : "text-gray-900"
                      )}>
                        {product.name}
                      </h2>
                      
                      <div className="flex items-center gap-6 md:gap-8 mb-6 pb-6 md:mb-8 md:pb-8 border-b border-zinc-500/10">
                        <div className="flex flex-col">
                          <span className={cn(
                            "text-[8px] md:text-[9px] font-black uppercase tracking-[0.2em] mb-1",
                            isMachine ? "text-zinc-600" : "text-gray-400"
                          )}>Starting Unit Price</span>
                          <div className="flex items-baseline gap-1">
                            {product.price > 0 ? (
                              <>
                                <span className="text-xs md:text-sm font-black text-amber-500">₹</span>
                                <span className="text-xl md:text-4xl font-black tracking-tighter">
                                  {product.price.toLocaleString()}
                                </span>
                              </>
                            ) : (
                              <span className="text-lg md:text-2xl font-black tracking-tighter uppercase text-amber-500">
                                Quotation Required
                              </span>
                            )}
                          </div>
                        </div>
                        
                        <div className="h-10 w-px bg-zinc-500/10" />
                        
                        <div className="flex flex-col">
                          <span className={cn(
                            "text-[8px] md:text-[9px] font-black uppercase tracking-[0.2em] mb-1",
                            isMachine ? "text-zinc-600" : "text-gray-400"
                          )}>Availability</span>
                          <span className={cn(
                            "text-xs md:text-sm font-black uppercase tracking-tight",
                            isMachine ? "text-amber-500" : "text-zinc-900"
                          )}>Unit Available</span>
                        </div>
                      </div>

                      <p className={cn(
                        "text-sm md:text-lg leading-relaxed font-semibold transition-colors mb-6",
                        isMachine ? "text-zinc-400 group-hover:text-zinc-300" : "text-gray-600"
                      )}>
                        {product.description}
                      </p>

                      {/* Reviews Section */}
                      <div className={cn(
                        "pt-6 border-t space-y-4",
                        isMachine ? "border-white/5" : "border-gray-100"
                      )}>
                        <div className="flex items-center justify-between">
                          <label className={cn(
                            "text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em]",
                            isMachine ? "text-zinc-500" : "text-gray-400"
                          )}>Customer Reviews</label>
                          {reviews.length > 0 && (
                            <div className="flex items-center gap-1">
                              <span className="text-amber-500 font-bold">★</span>
                              <span className={cn("text-[10px] md:text-[11px] font-black tracking-tight", isMachine ? "text-white" : "text-gray-900")}>
                                {(reviews.reduce((acc, r) => acc + (r.rating || 0), 0) / reviews.length).toFixed(1)} / 5
                              </span>
                            </div>
                          )}
                        </div>
                        
                        {reviewsLoading ? (
                          <div className="text-center py-4">
                            <div className="animate-spin w-5 h-5 border-2 border-amber-500 border-t-transparent rounded-full mx-auto" />
                          </div>
                        ) : reviews.length === 0 ? (
                          <p className={cn("text-xs italic", isMachine ? "text-zinc-500" : "text-gray-400")}>
                            No reviews verified yet for this specification.
                          </p>
                        ) : (
                          <div className="space-y-3 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                            {reviews.map((rev) => (
                              <div 
                                key={rev.id} 
                                className={cn(
                                  "p-3 rounded-2xl border text-xs leading-relaxed transition-all",
                                  isMachine ? "bg-white/5 border-white/10" : "bg-gray-50 border-gray-100/80"
                                )}
                              >
                                <div className="flex items-center justify-between mb-1">
                                  <span className={cn("font-black tracking-tight", isMachine ? "text-white" : "text-gray-900")}>
                                    {rev.customer_name}
                                  </span>
                                  <div className="text-amber-500 text-[9px] tracking-widest font-black">
                                    {"★".repeat(rev.rating || 5)}{"☆".repeat(5 - (rev.rating || 5))}
                                  </div>
                                </div>
                                <p className={isMachine ? "text-zinc-400" : "text-gray-600"}>
                                  {rev.comment}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {product.variants && product.variants.length > 0 && (
                      <div className="space-y-3">
                        <label className={cn(
                          "text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em]",
                          isMachine ? "text-zinc-500" : "text-gray-400"
                        )}>Technical Configurations</label>
                        <div className="flex flex-wrap gap-2 md:gap-3">
                          {product.variants.map((v) => (
                            <button
                              key={v}
                              onClick={() => setSelectedVariant(v)}
                              className={cn(
                                "px-4 py-2.5 md:px-6 md:py-3 rounded-xl text-[10px] md:text-xs font-black transition-all border uppercase tracking-widest",
                                selectedVariant === v
                                  ? (isMachine ? "bg-amber-500 text-black border-amber-500" : "bg-black text-white border-black")
                                  : (isMachine ? "bg-white/5 text-zinc-300 border-white/10" : "bg-gray-50 text-gray-900 border-gray-100")
                              )}
                            >
                              {v}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="pt-6 border-t border-zinc-100/10 mt-6 space-y-4 pb-12 md:pb-0">
                      <div className="flex flex-col sm:grid sm:grid-cols-2 gap-3 md:gap-4">
                        <button 
                          onClick={handleAddToCart}
                          className={cn(
                            "py-4 md:py-5 rounded-2xl md:rounded-[2rem] font-black text-xs md:text-lg uppercase tracking-widest transition-all active:scale-95 shadow-lg flex items-center justify-center gap-3 w-full",
                            isMachine 
                              ? "bg-white/10 text-white border border-white/20 hover:bg-white/20" 
                              : "bg-gray-100 text-black hover:bg-gray-200"
                          )}
                        >
                          <ShoppingCart className="w-4 h-4 md:w-5 md:h-5" />
                          Add To Cart
                        </button>
                        <button 
                          onClick={handleBuyNow}
                          className={cn(
                            "py-4 md:py-5 rounded-2xl md:rounded-[2rem] font-black text-xs md:text-lg uppercase tracking-widest transition-all active:scale-95 shadow-lg flex items-center justify-center gap-3 w-full",
                            isMachine 
                               ? "bg-amber-500 text-black hover:bg-amber-400" 
                               : "bg-black text-white hover:bg-gray-800"
                          )}
                        >
                          <CreditCard className="w-4 h-4 md:w-5 md:h-5" />
                          Buy Now
                        </button>
                      </div>

                      <button 
                        onClick={() => setShowOrderForm(true)}
                        className={cn(
                          "w-full py-2 rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest transition-all hover:underline",
                          isMachine ? "text-amber-500/60" : "text-gray-400"
                        )}
                      >
                        Request Custom Quotation
                      </button>
                      
                      <div className={cn(
                        "p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border transition-all text-center",
                        isMachine 
                          ? "bg-white/5 border-white/10 text-zinc-500" 
                          : "bg-gray-50 border-gray-100 text-gray-400"
                      )}>
                        <p className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em]">
                          Regional logistics and final verification will be handled via direct consultation after order submittal.
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="max-w-2xl mx-auto pb-12 md:pb-0">
                    <div className="flex items-center gap-4 mb-6 md:mb-8">
                      <button 
                        onClick={() => setShowOrderForm(false)}
                        className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center transition-colors",
                          isMachine ? "bg-white/5 hover:bg-white/10" : "bg-gray-100 hover:bg-gray-200"
                        )}
                      >
                        <ArrowLeft className="w-5 h-5" />
                      </button>
                      <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight">Order Details</h3>
                    </div>
                    
                    <OrderForm 
                      product={product} 
                      selectedVariant={selectedVariant}
                      onSuccess={() => setShowOrderForm(false)}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
