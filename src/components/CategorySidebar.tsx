import { Zap, Cpu, Layers, Hammer, ShoppingBag } from 'lucide-react';
import { cn } from '../lib/utils';
import { Category } from '../types';

interface SidebarProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

export default function CategorySidebar({ activeCategory, onCategoryChange }: SidebarProps) {
  const categories = [
    { name: '3D Printing Parts', icon: Zap },
    { name: 'VMC Machining Parts', icon: Cpu },
    { name: '3D Printing Machines', icon: Layers },
    { name: 'VMC Machining Machines', icon: Hammer },
    { name: 'Filament Shop', icon: ShoppingBag },
  ];

  return (
    <div className="hidden lg:block w-72 bg-white border-r border-gray-100 h-full py-6">
      <div className="px-6 mb-6">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
          Main Categories
        </h3>
      </div>
      <nav className="space-y-1">
        {categories.map((cat) => (
          <button
            key={cat.name}
            onClick={() => onCategoryChange(cat.name)}
            className={cn(
              "w-full flex items-center gap-4 px-6 py-4 text-sm font-bold transition-all border-r-4",
              activeCategory === cat.name
                ? "bg-black/5 text-black border-black"
                : "text-gray-500 hover:text-black hover:bg-gray-50 border-transparent"
            )}
          >
            <cat.icon className={cn(
              "w-5 h-5",
              activeCategory === cat.name ? "text-black" : "text-gray-400"
            )} />
            {cat.name}
          </button>
        ))}
      </nav>
      
      <div className="mt-12 px-6">
        <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Member Benefit</p>
          <h4 className="text-sm font-black text-gray-900 mb-4">Get up to 10% off Voucher</h4>
          <button className="text-[10px] font-black uppercase tracking-widest text-white bg-black px-4 py-2 rounded-full">
            Claim Now
          </button>
        </div>
      </div>
    </div>
  );
}
