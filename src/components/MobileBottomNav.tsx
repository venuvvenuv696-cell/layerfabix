import { Home, Grid, ShoppingBag, ClipboardList } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { cn } from '../lib/utils';
import { useState } from 'react';

interface MobileBottomNavProps {
  onHomeClick: () => void;
  onCartClick: () => void;
  onTrackingClick: () => void;
}

export default function MobileBottomNav({
  onHomeClick,
  onCartClick,
  onTrackingClick
}: MobileBottomNavProps) {
  const { totalItems } = useCart();
  const [activeTab, setActiveTab] = useState<'home' | 'categories' | 'cart' | 'track'>('home');

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-100 flex items-center justify-around z-40 md:hidden pb-safe"
      id="mobile-bottom-nav"
    >
      {/* Home */}
      <button
        onClick={() => {
          setActiveTab('home');
          onHomeClick();
        }}
        className="flex flex-col items-center justify-center flex-1 h-full py-2 transition-all active:scale-95"
      >
        <Home 
          className={cn(
            "w-5 h-5 transition-colors duration-200",
            activeTab === 'home' ? "text-[#FFD700] fill-[#FFD700]/10" : "text-black"
          )} 
        />
        <span 
          className={cn(
            "text-[9px] font-black uppercase tracking-wider mt-1 transition-colors duration-200",
            activeTab === 'home' ? "text-[#FFD700]" : "text-gray-500"
          )}
        >
          Home
        </span>
      </button>

      {/* Categories */}
      <a
        href="#catalog"
        onClick={() => setActiveTab('categories')}
        className="flex flex-col items-center justify-center flex-1 h-full py-2 transition-all active:scale-95 text-center no-underline"
      >
        <Grid 
          className={cn(
            "w-5 h-5 transition-colors duration-200 mx-auto",
            activeTab === 'categories' ? "text-[#FFD700] fill-[#FFD700]/10" : "text-black"
          )} 
        />
        <span 
          className={cn(
            "text-[9px] font-black uppercase tracking-wider mt-1 transition-colors duration-200 block",
            activeTab === 'categories' ? "text-[#FFD700]" : "text-gray-500"
          )}
        >
          Categories
        </span>
      </a>

      {/* Cart Button */}
      <button
        onClick={() => {
          setActiveTab('cart');
          onCartClick();
        }}
        className="flex flex-col items-center justify-center flex-1 h-full py-2 transition-all active:scale-95 relative"
      >
        <div className="relative">
          <ShoppingBag 
            className={cn(
              "w-5 h-5 transition-colors duration-100",
              activeTab === 'cart' ? "text-[#FFD700] fill-[#FFD700]/10" : "text-black"
            )} 
          />
          {totalItems > 0 && (
            <span className="absolute -top-1.5 -right-2 bg-amber-500 text-black text-[8px] font-black h-4 w-4 rounded-full flex items-center justify-center border border-white">
              {totalItems}
            </span>
          )}
        </div>
        <span 
          className={cn(
            "text-[9px] font-black uppercase tracking-wider mt-1 transition-colors duration-200",
            activeTab === 'cart' ? "text-[#FFD700]" : "text-gray-500"
          )}
        >
          Cart
        </span>
      </button>

      {/* Track Button */}
      <button
        onClick={() => {
          setActiveTab('track');
          onTrackingClick();
        }}
        className="flex flex-col items-center justify-center flex-1 h-full py-2 transition-all active:scale-95"
      >
        <ClipboardList 
          className={cn(
            "w-5 h-5 transition-colors duration-200",
            activeTab === 'track' ? "text-[#FFD700] fill-[#FFD700]/10" : "text-black"
          )} 
        />
        <span 
          className={cn(
            "text-[9px] font-black uppercase tracking-wider mt-1 transition-colors duration-200",
            activeTab === 'track' ? "text-[#FFD700]" : "text-gray-500"
          )}
        >
          Track
        </span>
      </button>
    </div>
  );
}
