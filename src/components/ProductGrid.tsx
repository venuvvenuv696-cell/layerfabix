import { useState, useEffect } from 'react';
import { Product, Category } from '../types';
import ProductCard from './ProductCard';
import { motion, AnimatePresence } from 'motion/react';
import { Layers, Zap, Cpu, Hammer, Upload, ShoppingBag } from 'lucide-react';
import { cn } from '../lib/utils';
import CustomOrderModal from './CustomOrderModal';

interface ProductGridProps {
  products: Product[];
  loading?: boolean;
  supabaseConnected?: boolean;
  onProductClick: (product: Product) => void;
  onBuyNow?: (product: Product) => void;
  onAuthRequired?: () => void;
  searchQuery?: string;
  activeCategory?: string;
  onCategoryChange?: (category: string) => void;
}

export default function ProductGrid({ 
  products, 
  loading, 
  supabaseConnected,
  onProductClick, 
  onBuyNow, 
  onAuthRequired,
  searchQuery,
  activeCategory: externalCategory,
  onCategoryChange
 }: ProductGridProps) {
  const [internalCategory, setInternalCategory] = useState<Category | 'All'>('All');
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [targetCategory, setTargetCategory] = useState<'3D Printing' | 'VMC Machining'>('3D Printing');

  const activeCategory = externalCategory !== undefined ? externalCategory : internalCategory;

  const setActiveCategory = (cat: Category | 'All') => {
    if (onCategoryChange) {
      onCategoryChange(cat);
    } else {
      setInternalCategory(cat);
    }
  };

  useEffect(() => {
    if (searchQuery) {
      setActiveCategory('All');
    }
  }, [searchQuery]);

  const displayedProducts = products.filter(product => {
    const matchesSearch = !searchQuery || 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = activeCategory === 'All' || product.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  const handleOpenCustomModal = (category: string) => {
    const service = category.includes('3D') ? '3D Printing' : 'VMC Machining';
    setTargetCategory(service);
    setCustomModalOpen(true);
  };

  const categoryToSectionId = (cat: string) => {
    return cat.toLowerCase().replace(/\s+/g, '-');
  };

  const dynamicCategories = Array.from(new Set(products.map(p => p.category)));
  const displayCategories = activeCategory === 'All' ? dynamicCategories : [activeCategory as Category];

  if (loading) {
    return (
      <section className="py-24 w-full px-4 text-center">
        <div className="animate-spin w-12 h-12 border-4 border-zinc-950 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-gray-500 font-medium uppercase tracking-widest text-[10px]">Synchronizing Inventories...</p>
      </section>
    );
  }

  const getCategoryIcon = (categoryName: string) => {
    const name = categoryName.toLowerCase();
    if (name.includes('filament')) return ShoppingBag;
    if (name.includes('vmc') && name.includes('part')) return Cpu;
    if (name.includes('vmc')) return Hammer;
    if (name.includes('3d') && name.includes('part')) return Zap;
    if (name.includes('3d')) return Layers;
    return Zap;
  };

  return (
    <section className="py-10 md:py-24 w-full px-4" id="catalog">
      {/* Category Tabs */}
      {products.length > 0 && (
        <div className="grid grid-cols-2 lg:flex lg:flex-wrap items-center justify-center gap-2 mb-16 p-2 bg-gray-100/50 backdrop-blur rounded-[1.5rem] md:rounded-[2rem] border border-gray-100 max-w-full md:max-w-3xl mx-4 md:mx-auto">
          <button
            onClick={() => setActiveCategory('All')}
            className={cn(
              "flex items-center justify-center gap-2 px-3 py-3.5 md:px-6 md:py-3.5 rounded-[1rem] md:rounded-[1.5rem] text-[9px] md:text-[11px] font-bold uppercase tracking-widest transition-all text-center leading-tight w-full lg:w-auto cursor-pointer",
              activeCategory === 'All' 
                ? "bg-white text-black shadow-lg shadow-black/5" 
                : "text-gray-400 hover:text-gray-600 hover:bg-white/40"
            )}
          >
            <Layers className={cn("w-3.5 h-3.5 md:w-4 md:h-4 flex-shrink-0", activeCategory === 'All' ? "text-black" : "text-gray-400")} />
            <span>All</span>
          </button>
          {dynamicCategories.map((catId) => {
            const CatIcon = getCategoryIcon(catId);
            return (
              <button
                key={catId}
                onClick={() => setActiveCategory(catId as Category)}
                className={cn(
                  "flex items-center justify-center gap-2 px-3 py-3.5 md:px-6 md:py-3.5 rounded-[1rem] md:rounded-[1.5rem] text-[9px] md:text-[11px] font-bold uppercase tracking-widest transition-all text-center leading-tight w-full lg:w-auto cursor-pointer",
                  activeCategory === catId 
                    ? "bg-white text-black shadow-lg shadow-black/5" 
                    : "text-gray-400 hover:text-gray-600 hover:bg-white/40"
                )}
              >
                <CatIcon className={cn("w-3.5 h-3.5 md:w-4 md:h-4 flex-shrink-0", activeCategory === catId ? "text-black" : "text-gray-400")} />
                <span>{catId}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="space-y-32">
        {displayedProducts.length === 0 ? (
          searchQuery ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="relative mb-8">
                <Layers className="w-20 h-20 text-gray-100" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <ShoppingBag className="w-8 h-8 text-amber-500 animate-pulse" />
                </div>
              </div>
              <h3 className="text-3xl font-black text-gray-900 uppercase italic tracking-tighter mb-4">
                No Matches Found
              </h3>
              <p className="text-gray-500 max-w-md mx-auto font-medium italic leading-relaxed">
                We could not find any precision components matching "{searchQuery}". Try refining your keywords or browse all category tabs.
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="relative mb-8">
                <Layers className="w-20 h-20 text-gray-100" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Cpu className="w-8 h-8 text-gray-300 animate-pulse" />
                </div>
              </div>
              <h3 className="text-3xl font-black text-gray-900 uppercase italic tracking-tighter mb-4">
                System Offline
              </h3>
              <p className="text-gray-500 max-w-md mx-auto font-medium italic leading-relaxed">
                {!supabaseConnected 
                  ? "Supabase credentials not detected. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in project settings to synchronize your engineering database."
                  : "No telemetry received from the procurement database. Ensure the 'products' table contains valid engineering components and public read access is granted."}
              </p>
              {!supabaseConnected && (
                <div className="mt-8 p-4 bg-amber-50 border border-amber-100 rounded-xl text-amber-800 text-[11px] font-bold uppercase tracking-wider">
                  Configuration Pending • Awaiting Security Handshake
                </div>
              )}
            </div>
          )
        ) : displayCategories.map((cat) => {
          const catProducts = displayedProducts.filter(p => p.category === cat);
          if (catProducts.length === 0) return null;
          
          return (
            <div key={cat} id={categoryToSectionId(cat)} className="scroll-mt-32">
              <div className="flex flex-col sm:flex-row sm:items-center gap-6 mb-12">
                <div className="flex items-center gap-6 flex-1">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black tracking-[0.4em] uppercase text-amber-500/60 mb-2">Collection</span>
                    <h2 className="text-5xl font-black tracking-tighter text-gray-900 uppercase italic leading-none">{cat}</h2>
                  </div>
                  <div className="h-px flex-1 bg-gradient-to-r from-gray-100 via-gray-200 to-transparent" />
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] font-black tracking-[0.2em] uppercase text-gray-400">Inventory</span>
                    <span className="text-lg font-black text-gray-300">
                      {catProducts.length.toString().padStart(2, '0')}
                    </span>
                  </div>
                </div>
                
                  {(cat.toLowerCase().includes('part') || cat.toLowerCase().includes('rod')) && (
                    <UploadDesignButton cat={cat} handleOpenCustomModal={handleOpenCustomModal} />
                  )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-8">
                <AnimatePresence mode="popLayout">
                  {catProducts.map((product) => (
                    <ProductCard 
                      key={product.id} 
                      product={product} 
                      onClick={onProductClick} 
                      onBuyNow={onBuyNow}
                      onAuthRequired={onAuthRequired}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>

      <CustomOrderModal 
        isOpen={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        initialService={targetCategory}
      />
    </section>
  );
}

interface UploadDesignButtonProps {
  cat: string;
  handleOpenCustomModal: (cat: string) => void;
}

function UploadDesignButton({ cat, handleOpenCustomModal }: UploadDesignButtonProps) {
  const [isHovered, setIsHovered] = useState(false);
  const is3D = cat.toLowerCase().includes('3d');
  const isVMC = cat.toLowerCase().includes('vmc');

  const tooltipText = is3D
    ? 'Upload your 3D model file (STL, OBJ, STEP) — We will print it and deliver to your door!'
    : isVMC
    ? 'Upload your design file (DXF, STEP, IGS) — We will CNC machine your part and deliver it!'
    : 'Upload your design file and production requirements for instant custom fabrication.';

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => handleOpenCustomModal(cat)}
        className="relative overflow-hidden group flex items-center justify-center gap-3 bg-zinc-950 text-white px-10 py-4 rounded-full text-[11px] font-black uppercase tracking-[0.25em] shadow-[0_20px_40px_rgba(0,0,0,0.2)] cursor-pointer"
      >
        {/* Animated Gold Gradient Border */}
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500 via-yellow-200 to-amber-500 opacity-20 group-hover:opacity-40 transition-opacity" />
        
        {/* Shimmer Effect */}
        <motion.div 
          animate={{ x: ['-100%', '200%'] }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[-20deg]"
        />

        <div className="relative flex items-center gap-3">
          <Upload className="w-4 h-4 text-amber-400" />
          <span className="text-white">Upload Your Design</span>
        </div>
        
        {/* Background Glow */}
        <div className="absolute inset-0 bg-amber-500/0 group-hover:bg-amber-500/5 transition-colors duration-500" />
      </motion.button>

      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10, x: "-50%" }}
            animate={{ opacity: 1, scale: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, scale: 0.95, y: 10, x: "-50%" }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full mb-4 left-1/2 w-80 p-4 bg-zinc-950 text-white text-[11px] font-medium leading-relaxed rounded-2xl border border-amber-500 shadow-[0_15px_30px_rgba(0,0,0,0.5)] text-center z-50 pointer-events-none"
          >
            {tooltipText}
            {/* Tooltip Arrow */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 w-3 h-3 bg-zinc-950 border-r border-b border-amber-500 rotate-45 -translate-y-[6px]" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
