import React, { useState, useEffect } from 'react';
import { Menu, X, Hammer, Search, Heart, ShoppingBag, User, LogOut, Shield, MapPin, Cpu, Zap, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { STORE_NAME } from '../constants';
import { cn } from '../lib/utils';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  logoUrl: string | null;
  onLogoClick: () => void;
  onCartClick: () => void;
  onAuthClick: () => void;
  onAdminClick: () => void;
  onTrackingClick: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onCategoryChange?: (category: string) => void;
  setView?: (view: 'catalogue' | 'cart' | 'checkout') => void;
}

export default function Navbar({ 
  logoUrl, 
  onLogoClick, 
  onCartClick, 
  onAuthClick, 
  onAdminClick,
  onTrackingClick,
  searchQuery,
  onSearchChange,
  onCategoryChange,
  setView
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { totalItems } = useCart();
  const { user, signOut, isAdmin } = useAuth();

  const handleNavLinkClick = (linkName: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (setView) {
      setView('catalogue');
    }
    
    // Clear search query to show all matching products
    onSearchChange('');

    if (linkName === 'Home') {
      if (onCategoryChange) {
        onCategoryChange('All');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (linkName === '3D Parts') {
      if (onCategoryChange) {
        onCategoryChange('3D Printing Parts');
      }
      scrollToSection('3d-printing-parts');
    } else if (linkName === 'VMC Parts') {
      if (onCategoryChange) {
        onCategoryChange('VMC Machining Parts');
      }
      scrollToSection('vmc-machining-parts');
    } else if (linkName === '3D Machine') {
      if (onCategoryChange) {
        onCategoryChange('3D Machine');
      }
      scrollToSection('3d-machine');
    } else if (linkName === 'VMC Machine') {
      if (onCategoryChange) {
        onCategoryChange('VMC Machine');
      }
      scrollToSection('vmc-machine');
    } else if (linkName === 'Filament') {
      if (onCategoryChange) {
        onCategoryChange('Filament Shop');
      }
      scrollToSection('filament-shop');
    } else if (linkName === 'Track Order') {
      onTrackingClick();
    }
  };

  const scrollToSection = (id: string) => {
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        const catEl = document.getElementById('catalog');
        if (catEl) {
          catEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }, 100);
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: '3D Parts', href: '#3d-printing-parts' },
    { name: 'VMC Parts', href: '#vmc-machining-parts' },
    { name: '3D Machine', href: '#3d-machine' },
    { name: 'VMC Machine', href: '#vmc-machine' },
    { name: 'Filament', href: '#filament-shop' },
  ];

  const categoryTabs = [
    { name: '3D Parts', label: '3D Parts', href: '#3d-printing-parts', icon: Zap },
    { name: 'VMC Parts', label: 'VMC Parts', href: '#vmc-machining-parts', icon: Cpu },
    { name: '3D Machine', label: '3D Machine', href: '#3d-machine', icon: Layers },
    { name: 'VMC Machine', label: 'VMC Machine', href: '#vmc-machine', icon: Hammer },
    { name: 'Filament', label: 'Filament', href: '#filament-shop', icon: ShoppingBag },
  ];

  return (
    <>
      {/* DESKTOP NAVBAR */}
      <nav 
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500 hidden md:block",
          scrolled 
            ? "bg-white/95 backdrop-blur-xl border-b border-gray-100 py-3 shadow-sm" 
            : "bg-transparent py-4 sm:py-6"
        )}
      >
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <div 
              onClick={onLogoClick}
              className="flex items-center gap-2 group cursor-pointer"
            >
              {logoUrl ? (
                <motion.div 
                  animate={{ 
                    scale: [1, 1.05, 1],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl overflow-hidden shadow-lg shadow-black/10"
                >
                  <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
                </motion.div>
              ) : (
                <div className="bg-black p-2 rounded-xl group-hover:rotate-12 transition-transform shadow-lg shadow-black/10">
                  <Hammer className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
              )}
              <div className="flex flex-col">
                <span className="text-base sm:text-xl font-black tracking-tighter text-gray-900 leading-none">
                  {STORE_NAME}
                </span>
                <span className="text-[8px] sm:text-[10px] font-black text-amber-500 uppercase tracking-widest leading-none mt-1 hidden xs:block">
                  Advanced Engineering
                </span>
              </div>
            </div>

            {/* Desktop Search - Center-ish */}
            <div className="hidden lg:flex flex-1 max-w-sm mx-8">
              <div className="relative w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Search precision parts..." 
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full bg-gray-50 hover:bg-gray-100 focus:bg-white focus:ring-2 focus:ring-black outline-none rounded-full py-2.5 pl-11 pr-4 text-xs font-bold transition-all border border-transparent"
                />
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden xl:flex items-center space-x-8">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleNavLinkClick(link.name, e)}
                  className="text-[11px] font-black uppercase tracking-widest text-[#0a0a0a] hover:text-amber-500 transition-colors whitespace-nowrap"
                >
                  {link.name}
                </a>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1.5 sm:gap-4 ml-4">
              <button 
                onClick={onTrackingClick}
                className="hidden md:flex items-center gap-2 px-3.5 py-2.5 sm:px-4 sm:py-2 bg-gray-50 hover:bg-zinc-900 border border-gray-200/60 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-700 transition-all active:scale-95 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-amber-500" />
                <span className="hidden md:inline">Track Order</span>
              </button>

              <button className="hidden sm:flex items-center justify-center p-2 text-gray-500 hover:text-black hover:bg-gray-50 rounded-xl transition-all">
                <Search className="w-5 h-5 lg:hidden" />
                <Heart className="w-5 h-5 hidden lg:block" />
              </button>
              
              <div className="h-8 w-px bg-gray-100 mx-1 hidden sm:block" />

              <div className="relative">
                <button 
                  onClick={user ? () => setShowUserMenu(!showUserMenu) : onAuthClick}
                  className={cn(
                    "p-2 sm:p-2.5 rounded-xl transition-all active:scale-95 group relative",
                    user ? "bg-amber-500 text-black shadow-lg shadow-amber-500/20" : "bg-gray-100 text-gray-500 hover:text-black hover:bg-gray-200"
                  )}
                >
                  <User className="w-4 h-4 sm:w-5 sm:h-5 group-hover:scale-110 transition-transform" />
                  {user && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full" />
                  )}
                </button>

                <AnimatePresence>
                  {showUserMenu && user && (
                    <>
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-40"
                        onClick={() => setShowUserMenu(false)}
                      />
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        className="absolute right-0 mt-3 w-64 bg-white rounded-[2rem] shadow-2xl border border-gray-100 z-50 overflow-hidden py-4"
                      >
                        <div className="px-6 py-4 border-b border-gray-50 mb-2">
                          <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Authenticated</p>
                          <p className="text-sm font-black text-gray-900 truncate">{user.email}</p>
                        </div>

                        {isAdmin && (
                          <button 
                            onClick={() => {
                              onAdminClick();
                              setShowUserMenu(false);
                            }}
                            className="w-full text-left px-6 py-4 hover:bg-gray-50 flex items-center gap-3 transition-colors group"
                          >
                            <Shield className="w-5 h-5 text-amber-500 group-hover:scale-110 transition-transform" />
                            <span className="text-xs font-black uppercase tracking-widest text-gray-700">Command Center</span>
                          </button>
                        )}

                        <button 
                          onClick={() => {
                            signOut();
                            setShowUserMenu(false);
                          }}
                          className="w-full text-left px-6 py-4 hover:bg-red-50 flex items-center gap-3 transition-colors group"
                        >
                          <LogOut className="w-5 h-5 text-red-500 group-hover:scale-110 transition-transform" />
                          <span className="text-xs font-black uppercase tracking-widest text-red-600">Sign Out</span>
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>

              <button 
                onClick={onCartClick}
                className="relative p-2 sm:p-2.5 bg-black text-white rounded-xl hover:bg-gray-800 transition-all active:scale-95 shadow-lg shadow-black/10 group"
              >
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 group-hover:scale-110 transition-transform" />
                <AnimatePresence>
                  {totalItems > 0 && (
                     <motion.span 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-amber-500 text-black text-[10px] font-black rounded-full flex items-center justify-center shadow-lg border-2 border-white"
                    >
                      {totalItems}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              {/* Mobile Menu Button - hidden in modern mobile design since we have custom bar */}
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="xl:hidden p-2 text-gray-900 hover:bg-gray-50 rounded-xl transition-colors md:block hidden"
              >
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu dropdown for desktop navigation leftovers on tablets if menu clicked */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="xl:hidden bg-white border-b border-gray-100 overflow-hidden"
            >
              <div className="px-4 pt-4 pb-8 space-y-4">
                {navLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={(e) => {
                      handleNavLinkClick(link.name, e);
                      setIsOpen(false);
                    }}
                    className="block text-xl font-black text-gray-900 tracking-tighter"
                  >
                    {link.name}
                  </a>
                ))}
                <button
                  onClick={() => {
                    onTrackingClick();
                    setIsOpen(false);
                  }}
                  className="w-full text-left text-xl font-[900] text-amber-500 tracking-tighter uppercase flex items-center gap-2 py-1 cursor-pointer"
                >
                  <MapPin className="w-5 h-5 animate-bounce" />
                  Track Order
                </button>
                
                <div className="pt-6 border-t border-gray-100 space-y-4">
                  {user ? (
                    <div className="space-y-4 bg-gray-50 p-4 rounded-2xl">
                      <div className="px-2">
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Authenticated</p>
                        <p className="text-sm font-black text-gray-900 truncate">{user.email}</p>
                      </div>
                      {isAdmin && (
                        <button 
                          onClick={() => {
                            onAdminClick();
                            setIsOpen(false);
                          }}
                          className="w-full text-left py-3 px-4 bg-zinc-950 text-amber-400 border border-amber-400/20 rounded-xl flex items-center gap-3 transition-colors text-xs font-black uppercase tracking-widest"
                        >
                          <Shield className="w-4 h-4 text-amber-400" />
                          Command Center
                        </button>
                      )}
                      <button 
                        onClick={() => {
                          signOut();
                          setIsOpen(false);
                        }}
                        className="w-full text-left py-3 px-4 bg-red-50 text-red-600 rounded-xl flex items-center gap-3 transition-colors text-xs font-black uppercase tracking-widest"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        onAuthClick();
                        setIsOpen(false);
                      }}
                      className="w-full text-center py-4 bg-black text-[#FFD700] hover:text-white border-2 border-[#FFD700]/30 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg active:scale-95 cursor-pointer"
                    >
                      Login / Sign Up
                    </button>
                  )}

                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input 
                      type="text" 
                      placeholder="Search precision parts..." 
                      value={searchQuery}
                      onChange={(e) => onSearchChange(e.target.value)}
                      className="w-full bg-gray-50 hover:bg-gray-100 focus:bg-white focus:ring-2 focus:ring-black outline-none rounded-2xl py-4 pl-11 pr-4 text-[10px] font-black uppercase tracking-widest transition-all border border-transparent"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* MOBILE TOP BAR + CATEGORY ICONS ROW */}
      <div className="fixed top-0 left-0 right-0 z-50 md:hidden bg-white border-b border-gray-100 flex flex-col shadow-sm">
        {/* Row 1: Burger + Logo Left, Cart Right */}
        <div className="flex items-center justify-between px-4 h-14 bg-white">
          <div className="flex items-center gap-3">
            {/* Hamburger button */}
            <button
              onClick={() => setIsOpen(true)}
              className="p-2 -ml-2 text-gray-800 hover:bg-gray-50 rounded-xl transition-colors active:scale-95 cursor-pointer"
              id="mobile-hamburger-btn"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Logo */}
            <div 
              onClick={onLogoClick}
              className="flex items-center gap-2 cursor-pointer"
            >
              {logoUrl ? (
                <div className="w-8 h-8 rounded-lg overflow-hidden border border-gray-100 shadow-sm">
                  <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="bg-black p-1.5 rounded-lg text-white">
                  <Hammer className="w-4 h-4 text-white" />
                </div>
              )}
              <span className="text-[15px] font-black tracking-tight text-gray-900 leading-none uppercase">
                {STORE_NAME}
              </span>
            </div>
          </div>

          {/* Cart Icon */}
          <button 
            onClick={onCartClick}
            className="relative p-2.5 text-gray-800 bg-gray-50 hover:bg-gray-105 active:scale-95 rounded-xl transition-all cursor-pointer"
            id="mobile-top-cart-btn"
          >
            <ShoppingBag className="w-5 h-5" />
            <AnimatePresence>
              {totalItems > 0 && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-black text-[9px] font-black rounded-full flex items-center justify-center border border-white shadow-sm"
                >
                  {totalItems}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>

        {/* Row 2: Search bar below */}
        <div className="px-4 pb-3 bg-white">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search..." 
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-gray-50 hover:bg-gray-100 focus:bg-white outline-none rounded-full py-1.5 pl-9 pr-4 text-xs font-semibold transition-all border border-gray-100 shadow-none text-gray-850"
            />
          </div>
        </div>

        {/* Category Icons Row (horizontal scrollable row below top bar) */}
        <div className="bg-white border-t border-gray-50 py-2 pb-2.5 px-3 overflow-x-auto scrollbar-none flex gap-3 shadow-inner">
          {categoryTabs.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <a
                key={tab.name}
                href={tab.href}
                className="flex flex-col items-center gap-1.5 flex-shrink-0 bg-gray-50/50 hover:bg-amber-50/25 border border-gray-100 rounded-xl px-2.5 py-1.5 min-w-[76px] transition-all active:scale-95 shadow-[0_2px_4px_rgba(0,0,0,0.01)]"
              >
                <div className="w-7 h-7 rounded-full bg-amber-400/10 flex items-center justify-center text-amber-500">
                  <IconComponent className="w-4 h-4 stroke-[2.5]" />
                </div>
                <span className="text-[9px] font-black tracking-tight text-gray-800 uppercase text-center leading-none">
                  {tab.label}
                </span>
              </a>
            );
          })}
        </div>
      </div>

      {/* MOBILE DRAWER / SLIDE-IN MENU */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black z-50 md:hidden"
            />

            {/* Slide-out Panel */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 bottom-0 left-0 w-4/5 max-w-sm bg-white z-[60] shadow-2xl flex flex-col md:hidden"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  {logoUrl ? (
                    <div className="w-8 h-8 rounded-lg overflow-hidden border">
                      <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="bg-black p-1.5 rounded-lg text-white">
                      <Hammer className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <span className="text-base font-black tracking-tight text-gray-900 uppercase">
                    {STORE_NAME}
                  </span>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 text-gray-500 hover:text-black hover:bg-gray-50 rounded-xl"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Links */}
              <div className="flex-1 overflow-y-auto px-4 py-6 space-y-2">
                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest pl-2 mb-4">Navigation</p>
                {navLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={(e) => {
                      handleNavLinkClick(link.name, e);
                      setIsOpen(false);
                    }}
                    className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-gray-700 hover:bg-gray-50 hover:text-black transition-colors"
                  >
                    <span>{link.name}</span>
                  </a>
                ))}

                <button
                  onClick={() => {
                    onTrackingClick();
                    setIsOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-amber-600 hover:bg-amber-50/50 transition-colors cursor-pointer text-left"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Track Order</span>
                </button>
              </div>

              {/* Drawer Footer / Profile Section */}
              <div className="p-4 border-t border-gray-100 bg-gray-50/50">
                {user ? (
                  <div className="space-y-3">
                    <div className="px-2">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Signed In As</p>
                      <p className="text-xs font-black text-gray-900 truncate leading-tight">{user.email}</p>
                    </div>

                    {isAdmin && (
                      <button 
                        onClick={() => {
                          onAdminClick();
                          setIsOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 py-2.5 px-3 bg-zinc-950 text-amber-500 border border-amber-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest cursor-pointer"
                      >
                        <Shield className="w-4 h-4" />
                        Command Center
                      </button>
                    )}

                    <button 
                      onClick={() => {
                        signOut();
                        setIsOpen(false);
                      }}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-red-50 text-red-600 rounded-xl text-xs font-black uppercase tracking-widest transition-colors hover:bg-red-100/50 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      onAuthClick();
                      setIsOpen(false);
                    }}
                    className="w-full text-center py-3.5 bg-black text-[#FFD700] hover:text-white border border-[#FFD700]/30 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-md active:scale-95 cursor-pointer"
                  >
                    Login / Sign Up
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
