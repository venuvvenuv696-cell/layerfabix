import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, Zap, Cpu, Layers, Hammer, ShoppingBag } from 'lucide-react';
import { cn } from '../lib/utils';

const SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1581024740989-4fc640428987?auto=format&fit=crop&q=80',
    title: 'Precision Machining',
    subtitle: 'Elite VMC Engineering',
    discount: 'Industrial Grade'
  },
  {
    image: 'https://images.unsplash.com/photo-1631477076113-c7b9f6979983?auto=format&fit=crop&q=80',
    title: 'Advanced Additive',
    subtitle: 'High-Performance 3D Printing',
    discount: 'Custom Spec'
  },
  {
    image: 'https://images.unsplash.com/photo-1518331647614-7a1f04cd34cf?auto=format&fit=crop&q=80',
    title: 'Metrology Rods',
    subtitle: 'Ultra-Tolerant Components',
    discount: 'New In Stock'
  }
];

const CATEGORIES = [
  { name: '3D Printing Parts', icon: Zap, href: '#3d-printing-parts' },
  { name: 'VMC Machining Parts', icon: Cpu, href: '#vmc-machining-parts' },
  { name: '3D Machine', icon: Layers, href: '#3d-machine' },
  { name: 'VMC Machine', icon: Cpu, href: '#vmc-machine' },
  { name: 'Filament Shop', icon: ShoppingBag, href: '#filament-shop' },
];

export default function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  useEffect(() => {
    if (hoveredCategory) return; // Pause slider if hovering categories
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === SLIDES.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [hoveredCategory]);

  const handleViewModels = () => {
    const matchingCat = CATEGORIES.find(c => c.name === hoveredCategory);
    if (matchingCat) {
      window.location.hash = matchingCat.href;
      const element = document.querySelector(matchingCat.href);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleDownloadSpecs = () => {
    const content = `LAYERFABIX MANUFACTURING AND PROCUREMENT DIVISION\n==================================================\n\nDatasheet for Category: ${hoveredCategory || 'General Engineering'}\nGenerated On: ${new Date().toLocaleDateString()}\n\nTechnical Parameters:\n--------------------\n1. Dimensional Tolerance: \n   - ±0.05 mm for 3D Printing (Additive Components)\n   - ±0.01 mm for CNC / VMC Machining (Subtractive Processing)\n\n2. Surface Finishes Available:\n   - Smooth As-Built, Bead-Blasted (Chemical Satin)\n   - Anodized (Type II / Type III Hardcoat), Zinc-Plated, Sandblasted Matte\n\n3. Approved Aerospace & Industrial Materials:\n   - Polyamide Nylon, Carbon Fiber Reinforced Composite, Ultem PEI\n   - Aluminum 6061-T6, Stainless Steel 316, Brass H59\n\nFor custom production upload your blueprints direct on the LayerFabix Order Command system.`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `LayerFabix_${(hoveredCategory || 'Specs').replace(/\s+/g, '_')}_Specifications.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const CATEGORY_VISUALS: Record<string, { title: string, subtitle: string, video: string }> = {
    '3D Printing Parts': {
      title: 'Precision Additive',
      subtitle: 'Engineered For Performance',
      video: 'https://v1.bg.gg/c/3d-printing.mp4' // High-quality industrial placeholder
    },
    'VMC Machining Parts': {
      title: 'Bespoke Machining',
      subtitle: 'Micron-Level Tolerance',
      video: 'https://v1.bg.gg/c/cnc-machining.mp4'
    },
    '3D Machine': {
      title: 'Advanced Printers',
      subtitle: 'Industrial Grade Hardware',
      video: 'https://v1.bg.gg/c/3d-machine.mp4'
    },
    'VMC Machine': {
      title: 'Precision VMC',
      subtitle: 'High-Speed Automated Lathes',
      video: 'https://v1.bg.gg/c/vmc-machine.mp4'
    },
    'Filament Shop': {
      title: 'Premium Polymer',
      subtitle: 'High-Grade Industrial Filament',
      video: 'https://v1.bg.gg/c/filament.mp4'
    }
  };

  return (
    <section className="bg-white pt-6 md:pt-24 pb-8 overflow-hidden max-w-full">
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="flex bg-white rounded-t-[2.5rem] overflow-hidden border-x border-t border-gray-100 min-h-[500px] w-full max-w-full">
          {/* Sidebar */}
          <div className="hidden lg:block w-80 bg-[#0a0a0a] border-r border-white/5 h-auto py-10 flex-shrink-0 relative overflow-hidden">
            {/* Background Glow for Sidebar */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-amber-500/5 blur-[50px] -translate-x-1/2 -translate-y-1/2" />
            
            <div className="px-10 mb-10 relative">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-600 mb-1">
                Collections
              </h3>
              <div className="h-0.5 w-8 bg-amber-500/40" />
            </div>
            <nav className="space-y-1 relative" onMouseLeave={() => setHoveredCategory(null)}>
              {CATEGORIES.map((cat) => (
                <a
                  key={cat.name}
                  href={cat.href}
                  onMouseEnter={() => setHoveredCategory(cat.name)}
                  className={cn(
                    "w-full flex items-center justify-between px-10 py-5 text-[11px] font-black transition-all group text-left uppercase tracking-[0.2em]",
                    hoveredCategory === cat.name ? "text-white bg-white/5" : "text-zinc-500 hover:text-white hover:bg-white/5"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <cat.icon className={cn(
                      "w-4 h-4 transition-colors",
                      hoveredCategory === cat.name ? "text-amber-500" : "text-zinc-700 group-hover:text-amber-500"
                    )} />
                    {cat.name}
                  </div>
                  <ChevronRight className={cn(
                    "w-3 h-3 transition-all text-amber-500",
                    hoveredCategory === cat.name ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0"
                  )} />
                </a>
              ))}
            </nav>
          </div>

          {/* Slider / Animation Area */}
          <div className="flex-1 relative bg-black p-4 lg:p-12 min-h-[400px] lg:min-h-[600px] overflow-hidden">
            <AnimatePresence mode="wait">
              {hoveredCategory ? (
                <motion.div
                  key={`cat-${hoveredCategory}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-10"
                >
                  {/* Category Video Background */}
                  <div className="absolute inset-0 bg-black">
                    <video
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-overlay"
                    >
                      <source src={CATEGORY_VISUALS[hoveredCategory]?.video} type="video/mp4" />
                    </video>
                  </div>
                  
                  {/* Background Accents (Abstract Industrial) */}
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(245,158,11,0.05),transparent)] pointer-events-none" />
                  
                  <div className="relative h-full flex flex-col justify-center max-w-full md:max-w-2xl p-4 sm:p-8 lg:p-12">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center gap-3 mb-4 sm:mb-6 max-w-full"
                    >
                      <div className="w-8 h-1 sm:w-10 sm:h-1 bg-amber-500" />
                      <span className="text-amber-500 text-xs sm:text-sm font-bold uppercase tracking-[0.4em]">
                        {CATEGORY_VISUALS[hoveredCategory]?.subtitle}
                      </span>
                    </motion.div>
                    
                    <motion.h2
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-2xl md:text-3xl lg:text-[7rem] font-black text-white mb-6 sm:mb-10 leading-[0.8] tracking-tighter uppercase italic max-w-full"
                    >
                      {CATEGORY_VISUALS[hoveredCategory]?.title.split(' ').map((word, i) => (
                        <span key={i} className="block last:text-zinc-700">{word}</span>
                      ))}
                    </motion.h2>

                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                      <button 
                        onClick={handleViewModels}
                        className="px-6 py-3.5 sm:px-10 sm:py-5 bg-white text-black text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em] rounded-xl hover:bg-amber-500 transition-all cursor-pointer text-center"
                      >
                        View Models
                      </button>
                      <button 
                        onClick={handleDownloadSpecs}
                        className="px-6 py-3.5 sm:px-10 sm:py-5 bg-white/5 border border-white/10 text-white text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em] rounded-xl hover:bg-white/10 transition-all cursor-pointer text-center"
                      >
                        Download Specs
                      </button>
                    </div>
                  </div>

                  {/* Visualizer Animation (Simplified for UI feel) */}
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1/3 h-full hidden lg:flex items-center justify-center opacity-30">
                    <motion.div
                      animate={{
                        rotate: [0, 360],
                        scale: [1, 1.1, 1],
                      }}
                      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                      className="w-96 h-96 border border-amber-500/20 rounded-full flex items-center justify-center"
                    >
                      <div className="w-80 h-80 border border-amber-500/40 rounded-full flex items-center justify-center border-dashed" />
                    </motion.div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.8 }}
                  className="relative h-full w-full rounded-[2rem] overflow-hidden group"
                >
                  <img 
                    src={SLIDES[currentSlide].image}
                    alt={SLIDES[currentSlide].title}
                    className="absolute inset-0 w-full h-full object-cover opacity-60 scale-105 group-hover:scale-100 transition-transform duration-[2000ms]"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent" />
                  
                  <div className="relative h-full flex flex-col justify-center max-w-full md:max-w-xl p-4 sm:p-8">
                    <motion.div
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.2 }}
                      className="flex items-center gap-3 mb-4 sm:mb-6 max-w-full"
                    >
                      <div className="w-8 h-1 sm:w-10 sm:h-1 bg-amber-500 rounded-full" />
                      <span className="text-amber-500 text-xs sm:text-sm font-bold uppercase tracking-[0.4em]">{SLIDES[currentSlide].subtitle}</span>
                    </motion.div>
                    
                    <motion.h1 
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="text-2xl md:text-3xl lg:text-[10rem] font-black text-white mb-6 sm:mb-8 leading-[0.8] tracking-tighter max-w-full"
                    >
                      {SLIDES[currentSlide].title.split(' ').map((word, i) => (
                        <span key={i} className="block last:text-zinc-700">{word}</span>
                      ))}
                    </motion.h1>

                    <motion.div
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.4 }}
                      className="flex flex-wrap items-center gap-3 sm:gap-6"
                    >
                      <a 
                        href="#catalog"
                        className="px-6 py-4 sm:px-12 sm:py-6 bg-amber-500 text-black rounded-[1rem] sm:rounded-[1.2rem] font-black text-[10px] sm:text-[12px] uppercase tracking-[0.25em] hover:bg-white transition-all flex items-center group/btn shadow-[0_20px_50px_rgba(245,158,11,0.2)] hover:shadow-white/10"
                      >
                        Enter Atelier
                        <ChevronRight className="w-4 h-4 ml-2 sm:ml-3 group-hover/btn:translate-x-1 transition-transform" />
                      </a>
                      <div className="flex items-center gap-3 sm:gap-4 py-2 px-4 sm:py-3 sm:px-8 bg-black/40 backdrop-blur-3xl border border-white/5 rounded-[1rem] sm:rounded-[1.2rem]">
                        <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-amber-500 animate-pulse shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
                        <div className="text-white">
                          <p className="text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.3em] opacity-40">Status</p>
                          <p className="text-xs sm:text-sm font-black uppercase tracking-tighter">{SLIDES[currentSlide].discount}</p>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Slider Controls - Only show if not hovering categories */}
            <AnimatePresence>
              {!hoveredCategory && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute bottom-6 md:bottom-16 right-4 sm:right-6 md:right-16 flex gap-2 sm:gap-4 z-20"
                >
                  <button 
                    onClick={() => setCurrentSlide((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1))}
                    className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all bg-black/20 backdrop-blur-sm cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
                  </button>
                  <button 
                    onClick={() => setCurrentSlide((prev) => (prev === SLIDES.length - 1 ? 0 : prev + 1))}
                    className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all bg-black/20 backdrop-blur-sm cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Dots */}
            {!hoveredCategory && (
              <div className="absolute bottom-6 md:bottom-16 left-1/2 -translate-x-1/2 flex gap-1.5 sm:gap-2 z-20">
                {SLIDES.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentSlide(i)}
                    className={cn(
                      "w-2 h-2 rounded-full transition-all",
                      currentSlide === i ? "bg-white w-8" : "bg-white/30"
                    )}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
