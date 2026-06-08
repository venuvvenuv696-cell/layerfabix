import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

interface LogoModalProps {
  isOpen: boolean;
  onClose: () => void;
  logoUrl: string | null;
}

export default function LogoModal({ isOpen, onClose, logoUrl }: LogoModalProps) {
  if (!logoUrl) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 cursor-zoom-out"
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.5, opacity: 0, rotate: 10 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative max-w-2xl w-full aspect-square"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Engineering Frame Accents */}
            <div className="absolute -inset-4 border border-white/20 rounded-3xl pointer-events-none" />
            <div className="absolute -inset-8 border border-white/5 rounded-[40px] pointer-events-none" />
            
            {/* Close Button */}
            <button 
              onClick={onClose}
              className="absolute -top-12 right-0 text-white/50 hover:text-white transition-colors"
            >
              <X className="w-8 h-8" />
            </button>

            {/* Logo Container */}
            <div className="relative w-full h-full bg-white rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(255,255,255,0.1)] group">
              <motion.img 
                animate={{ 
                  scale: [1, 1.02, 1],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                src={logoUrl} 
                alt="Enlarged Logo" 
                className="w-full h-full object-contain p-8"
              />
              
              {/* Scanline Effect */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent h-20 w-full animate-scan pointer-events-none" />
            </div>
            
            {/* Technical Labels */}
            <div className="absolute -bottom-12 left-0 right-0 flex justify-between items-center px-2">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">System Asset</span>
                <span className="text-xs font-mono text-cyan-400">BRAND_IDENTITY_V1.0</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">Status</span>
                <div className="flex items-center gap-2 justify-end">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-xs font-mono text-green-500">ACTIVE</span>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
