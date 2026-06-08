import { Product } from '../types';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, ArrowRight, Zap, ShoppingCart, CreditCard } from 'lucide-react';
import { cn } from '../lib/utils';
import { useCart } from '../contexts/CartContext';

interface ProductCardProps {
  product: Product;
  onClick: (product: Product) => void;
  onBuyNow?: (product: Product) => void;
  onAuthRequired?: () => void;
  key?: string | number;
}

export default function ProductCard({ product, onClick, onBuyNow, onAuthRequired }: ProductCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { addToCart } = useCart();
  
  const images = (product.imageUrls && product.imageUrls.length > 0 
    ? product.imageUrls 
    : [product.imageUrl]).filter(url => url && url.trim() !== "");

  const isMachine = product.category === '3D Machine' || product.category === 'VMC Machine';

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await addToCart(product);
    } catch (error: any) {
      if (error.message === 'AUTH_REQUIRED' && onAuthRequired) {
        onAuthRequired();
      }
    }
  };

  const handleBuyNow = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onBuyNow) onBuyNow(product);
  };

  const handleDragEnd = (e: any, { offset }: any) => {
    const swipe = offset.x;
    if (swipe < -50) {
      nextImage(e);
    } else if (swipe > 50) {
      prevImage(e);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -8 }}
      className={cn(
        "group relative bg-white rounded-[1.5rem] md:rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm transition-all cursor-pointer flex flex-col h-full",
        isMachine ? "hover:shadow-[0_40px_100px_rgba(245,158,11,0.15)] hover:border-amber-500/30" : "hover:shadow-[0_40px_80px_rgba(0,0,0,0.08)] hover:border-amber-500/20"
      )}
      onClick={() => onClick(product)}
    >
      <div className="aspect-square md:aspect-[4/5] overflow-hidden bg-gray-50 relative touch-none flex-shrink-0">
        <AnimatePresence mode="wait">
          {images[currentImageIndex] ? (
            <motion.img
              key={currentImageIndex}
              src={images[currentImageIndex]}
              alt={product.name}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={handleDragEnd}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 text-gray-400 gap-2">
              <ShoppingBag className="w-8 h-8 opacity-20" />
              <span className="text-[10px] font-black uppercase tracking-widest opacity-40">No Visual Data</span>
            </div>
          )}
        </AnimatePresence>
        
        {/* Overlay Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
        
        {/* Image Indicators Overlay */}
        {images.length > 1 && (
          <div className="absolute top-3 right-3 sm:top-6 sm:right-6 px-2.5 py-1 bg-black/40 backdrop-blur-md rounded-full text-[8px] sm:text-[9px] font-black text-white uppercase tracking-widest z-10 pointer-events-none">
            {currentImageIndex + 1} / {images.length}
          </div>
        )}
 
        <div className="absolute top-3 left-3 sm:top-6 sm:left-6 sm:right-6 flex flex-col gap-2 sm:gap-3 items-start pointer-events-none">
          <div className={cn(
            "backdrop-blur-xl px-2.5 py-1 sm:px-4 sm:py-1.5 rounded-full text-[7px] sm:text-[9px] font-black uppercase tracking-[0.2em] border shadow-xl transition-colors",
            isMachine 
              ? "bg-zinc-950 text-white border-white/20" 
              : "bg-white/80 text-black border-white/40"
          )}>
            {product.category}
          </div>
          {isMachine && (
            <div className="bg-gradient-to-r from-amber-600 to-amber-100 px-2.5 py-1 sm:px-4 sm:py-1.5 rounded-full text-[7px] sm:text-[9px] font-black uppercase tracking-[0.2em] text-black shadow-lg flex items-center gap-1.5 sm:gap-2">
              <Zap className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-black" />
              Heavy Duty
            </div>
          )}
        </div>
 
        {/* Quick View Details Indicator */}
        <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-6 sm:right-6 translate-y-4 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 ease-out z-10">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl sm:rounded-2xl py-2 px-3 sm:py-4 sm:px-6 flex items-center justify-between pointer-events-none">
            <span className="text-[8px] sm:text-[10px] font-black text-white uppercase tracking-[0.2em]">Examine Specifications</span>
            <ArrowRight className="w-3.5 h-3.5 text-white" />
          </div>
        </div>
      </div>
      
      <div className="p-3 sm:p-8 flex flex-col flex-1">
        <h3 className="text-xs sm:text-xl font-black text-gray-900 mb-1 sm:mb-3 tracking-tight group-hover:text-amber-600 transition-colors uppercase line-clamp-2 min-h-[2rem] sm:min-h-0">{product.name}</h3>
        <p className="text-gray-400 text-[10px] sm:text-sm line-clamp-2 mb-2 sm:mb-6 h-7 sm:h-10 leading-tight sm:leading-relaxed font-semibold">
          {product.description}
        </p>
        
        <div className="flex items-center justify-between pt-2 sm:pt-6 border-t border-gray-50 mb-3 sm:mb-8 overflow-visible">
          <div className="flex flex-col">
            <span className="text-[7px] sm:text-[9px] text-gray-300 font-black uppercase tracking-[0.2em] mb-0.5 sm:mb-1">Starting From</span>
            <div className="flex items-baseline gap-0.5">
              <span className="text-[9px] sm:text-xs font-black text-amber-500">₹</span>
              <span className="text-sm sm:text-2xl font-black text-gray-900 tracking-tighter">
                {product.price.toLocaleString()}
              </span>
            </div>
          </div>
          
          <div className="hidden sm:flex w-10 h-10 sm:w-14 sm:h-14 bg-white border border-zinc-100 text-zinc-900 rounded-xl sm:rounded-2xl items-center justify-center shadow-md sm:shadow-lg group-hover:bg-amber-500 group-hover:text-black group-hover:border-amber-500 transition-all duration-300">
            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>
 
        {/* Action Buttons */}
        <div className="flex flex-col sm:grid sm:grid-cols-2 gap-1.5 sm:gap-2 mt-auto">
          <button 
            onClick={handleAddToCart}
            className="hidden sm:flex items-center justify-center gap-1.5 py-3 bg-gray-100 text-black rounded-xl sm:rounded-2xl text-[8px] sm:text-[10px] font-black uppercase tracking-wider hover:bg-black hover:text-white transition-all active:scale-95 whitespace-nowrap"
          >
            <ShoppingCart className="w-4 h-4" />
            Add To Cart
          </button>
          <button 
            onClick={handleBuyNow}
            className="flex items-center justify-center gap-1.5 py-2.5 sm:py-3 bg-amber-500 text-black rounded-lg sm:rounded-2xl text-[8px] sm:text-[10px] font-black uppercase tracking-wider hover:bg-amber-600 transition-all active:scale-95 shadow-md sm:shadow-lg shadow-amber-500/10 whitespace-nowrap w-full"
          >
            <CreditCard className="w-3.5 h-3.5" />
            Buy Now
          </button>
        </div>
      </div>
 
      {/* Premium Border on Hover */}
      <div className="absolute inset-0 border border-amber-500/0 group-hover:border-amber-500/10 transition-colors pointer-events-none rounded-[1.5rem] md:rounded-[2.5rem]" />
    </motion.div>
  );
}
