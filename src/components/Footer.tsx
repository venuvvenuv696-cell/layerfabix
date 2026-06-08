import { Hammer, Mail, Phone, MapPin, Instagram, Linkedin, Twitter } from 'lucide-react';
import { motion } from 'motion/react';
import { STORE_NAME } from '../constants';

interface FooterProps {
  onAdminClick?: () => void;
  onTrackingClick: () => void;
  logoUrl: string | null;
  onLogoClick: () => void;
}

export default function Footer({ onAdminClick, onTrackingClick, logoUrl, onLogoClick }: FooterProps) {
  return (
    <footer id="contact" className="bg-white border-t border-gray-100 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="space-y-6">
            <div 
              onClick={onLogoClick}
              className="flex items-center gap-2 cursor-pointer group"
            >
              {logoUrl ? (
                <motion.div 
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  className="w-8 h-8 rounded-lg overflow-hidden cursor-pointer"
                >
                  <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
                </motion.div>
              ) : (
                <div className="bg-black p-1.5 rounded-lg">
                  <Hammer className="w-5 h-5 text-white" />
                </div>
              )}
              <span className="text-xl font-black tracking-tighter text-gray-900">
                {STORE_NAME}
              </span>
            </div>
            <p className="text-gray-500 leading-relaxed italic">
              "Engineering the impossible, one part at a time."
            </p>
            <div className="flex gap-4">
              <a 
                href="https://www.instagram.com/OFFICIAL.LAYERFABIX/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-black hover:text-white transition-all group/social"
              >
                <Instagram className="w-4 h-4 group-hover/social:scale-125 transition-transform" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-black hover:text-white transition-all">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-black hover:text-white transition-all">
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-6">Quick Links</h4>
            <ul className="space-y-4 text-sm text-gray-600">
              <li><a href="#home" className="hover:text-black transition-colors">Home</a></li>
              <li><a href="#3d-printing-parts" className="hover:text-black transition-colors">3D Printing Parts</a></li>
              <li><a href="#vmc-machining-parts" className="hover:text-black transition-colors">VMC Machining Parts</a></li>
              <li><a href="#3d-printing-machines" className="hover:text-black transition-colors">Industrial Machines</a></li>
              <li><a href="#filament-shop" className="hover:text-black transition-colors">Filament Shop</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6">Support</h4>
            <ul className="space-y-4 text-sm text-gray-600">
              <li>
                <button 
                  onClick={onTrackingClick}
                  className="hover:text-black transition-colors text-left cursor-pointer"
                >
                  Track Order
                </button>
              </li>
              <li><a href="#" className="hover:text-black transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-black transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-black transition-colors">FAQ</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6">Connect</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li className="leading-relaxed italic">
                Direct calling system enabled via bottom right support channels.
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-400">
          <p>© {new Date().getFullYear()} {STORE_NAME}. All rights reserved.</p>
          <div className="flex gap-8">
            <button 
              onClick={onAdminClick}
              className="hover:text-amber-600 transition-colors cursor-pointer"
            >
              Admin Dashboard
            </button>
            <span>Verified Manufacturing Partner</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
