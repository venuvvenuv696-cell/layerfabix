import React from 'react';
import { Home, Layers, ShoppingBag, ClipboardList } from 'lucide-react';
import { cn } from '../lib/utils';
import { useCart } from '../contexts/CartContext';

interface MobileNavProps {
  view: 'catalogue' | 'cart' | 'checkout';
  setView: (view: 'catalogue' | 'cart' | 'checkout') => void;
  onTrackingClick: () => void;
}

export default function MobileNav({ view, setView, onTrackingClick }: MobileNavProps) {
  const { totalItems } = useCart();

  const handleHomeClick = () => {
    setView('catalogue');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategoriesClick = () => {
    setView('catalogue');
    // Allow small timeout for DOM render view changes
    setTimeout(() => {
      const el = document.getElementById('catalog');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white/95 backdrop-blur-xl border-t border-gray-100/80 shadow-[0_-8px_30px_rgba(0,0,0,0.06)] px-2 pb-safe-bottom">
      <div className="flex justify-around items-center h-16 max-w-md mx-auto">
        {/* Home Button */}
        <button
          onClick={handleHomeClick}
          className={cn(
            "flex flex-col items-center justify-center flex-1 h-full py-1 text-center font-bold tracking-tight active:scale-95 transition-transform cursor-pointer",
            view === 'catalogue' ? "text-amber-500" : "text-gray-400 hover:text-gray-600"
          )}
          id="mobile-nav-home"
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Home</span>
        </button>

        {/* Categories Button */}
        <button
          onClick={handleCategoriesClick}
          className="flex flex-col items-center justify-center flex-1 h-full py-1 text-center font-bold tracking-tight active:scale-95 transition-transform text-gray-400 hover:text-gray-600 cursor-pointer"
          id="mobile-nav-categories"
        >
          <Layers className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Categories</span>
        </button>

        {/* Cart Button */}
        <button
          onClick={() => setView('cart')}
          className={cn(
            "flex flex-col items-center justify-center flex-1 h-full py-1 text-center font-bold tracking-tight active:scale-95 transition-transform relative cursor-pointer",
            view === 'cart' ? "text-amber-500" : "text-gray-400 hover:text-gray-600"
          )}
          id="mobile-nav-cart"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5 mb-0.5" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-amber-500 text-black text-[9px] font-black rounded-full h-4 w-4 flex items-center justify-center shadow-md animate-pulse">
                {totalItems}
              </span>
            )}
          </div>
          <span className="text-[10px]">Cart</span>
        </button>

        {/* Orders Button */}
        <button
          onClick={onTrackingClick}
          className="flex flex-col items-center justify-center flex-1 h-full py-1 text-center font-bold tracking-tight active:scale-95 transition-transform text-gray-400 hover:text-gray-600 cursor-pointer"
          id="mobile-nav-orders"
        >
          <ClipboardList className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">My Orders</span>
        </button>
      </div>
    </div>
  );
}
