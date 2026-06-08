import { useState, useEffect } from 'react';
import { Product } from './types';
import { INITIAL_PRODUCTS } from './constants';
import { supabase } from './lib/supabase';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProductGrid from './components/ProductGrid';
import ProductModal from './components/ProductModal';
import LogoModal from './components/LogoModal';
import HowItWorks from './components/HowItWorks';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import ContactButtons from './components/ContactButtons';
import MobileNav from './components/MobileNav';
import MobileBottomNav from './components/MobileBottomNav';
import AdminPanel from './components/AdminPanel';
import CartPage from './components/CartPage';
import CheckoutForm from './components/CheckoutForm';
import AuthModal from './components/AuthModal';
import OrderTrackingModal from './components/OrderTrackingModal';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { Toaster } from 'sonner';

function AppContent() {
  const { isAdmin, user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [view, setView] = useState<'catalogue' | 'cart' | 'checkout'>('catalogue');

  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [isLogoExpanded, setIsLogoExpanded] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);

  const [buyNowProduct, setBuyNowProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Initialize and load products from Supabase
  useEffect(() => {
    fetchProducts();
    fetchLogo();
  }, []); // Run once on mount

  const handleBuyNow = (product: Product) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    setBuyNowProduct(product);
    setView('checkout');
  };

  async function fetchLogo() {
    if (!supabase) return;
    try {
      const { data, error } = await supabase.storage.from('custom-orders').list('system');
      if (error) throw error;
      
      const logoFile = data?.find(f => f.name.startsWith('brand_logo_'));
      if (logoFile) {
        const { data: { publicUrl } } = supabase.storage.from('custom-orders').getPublicUrl(`system/${logoFile.name}`);
        setLogoUrl(publicUrl);
      }
    } catch (e: any) {
      console.warn('Unable to load brand logo from Supabase storage (utilizing layout default logo):', e?.message || String(e));
    }
  }

  async function fetchProducts() {
    if (!supabase) {
      console.warn('Supabase client not initialized - using fallback state');
      setProducts(INITIAL_PRODUCTS);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log('Fetching products from Supabase...');
      const { data, error } = await supabase
        .from('products')
        .select('*');

      if (error) {
        console.warn('Supabase products fetch failed: ', error.message || String(error));
        throw error;
      }

      console.log('Products received:', data);

      if (data && data.length > 0) {
        console.log('Raw data from Supabase:', data);
        const mapped = data.map((p: any) => {
          const allImages: string[] = [];
          
          const addImages = (val: any) => {
            if (!val) return;
            if (Array.isArray(val)) {
              val.forEach(item => addImages(item));
            } else if (typeof val === 'string') {
              const trimmed = val.trim();
              if (!trimmed) return;
              if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
                try {
                  const parsed = JSON.parse(trimmed);
                  addImages(parsed);
                  return;
                } catch (e) {}
              }
              if (trimmed.toLowerCase().startsWith('http')) {
                allImages.push(trimmed);
              }
            }
          };

          // Try all possible image field names
          addImages(p.image_url);
          addImages(p.imageUrl);
          addImages(p.image_urls);
          addImages(p.imageUrls);
          addImages(p.images);
          
          const uniqueImages = Array.from(new Set(allImages)).filter(url => url && url.startsWith('http'));
          
          return {
            ...p,
            id: p.id?.toString() || Math.random().toString(36).substr(2, 9),
            name: p.name || 'Unnamed Component',
            price: Number(p.price) || 0,
            category: p.category || 'Engineering Parts',
            description: p.description || 'Precision engineered component.',
            imageUrl: uniqueImages[0] || 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=800&auto=format&fit=crop',
            imageUrls: uniqueImages.length > 0 ? uniqueImages : ['https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=800&auto=format&fit=crop'],
            variants: Array.isArray(p.variants) ? p.variants : [],
            stock: Number(p.stock) ?? Number(p.stock_count) ?? 0
          };
        });
        console.log('Mapped products for UI:', mapped);
        setProducts(mapped);
      } else {
        console.warn('Supabase products table empty - using local engineering database fallback');
        setProducts(INITIAL_PRODUCTS);
      }
    } catch (error: any) {
      console.warn('Unable to fetch products from online store table (utilizing robust engineering hardware fallbacks):', error?.message || String(error));
      setProducts(INITIAL_PRODUCTS);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-black selection:text-white overflow-x-hidden w-full max-w-full">
      <Navbar 
        logoUrl={logoUrl} 
        onLogoClick={() => setIsLogoExpanded(true)}
        onCartClick={() => setView('cart')}
        onAuthClick={() => setIsAuthOpen(true)}
        onAdminClick={() => setIsAdminOpen(true)}
        onTrackingClick={() => setIsTrackingOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onCategoryChange={setSelectedCategory}
        setView={setView}
      />
      
      <main className="pt-[116px] md:pt-20 pb-16 md:pb-0">
        {view === 'catalogue' ? (
          <>
            <Hero />
            
            <ProductGrid 
              products={products} 
              loading={loading}
              supabaseConnected={!!supabase}
              onProductClick={setSelectedProduct} 
              onBuyNow={handleBuyNow}
              onAuthRequired={() => setIsAuthOpen(true)}
              searchQuery={searchQuery}
              activeCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />
            
            <HowItWorks />
            <FAQ />
          </>
        ) : view === 'cart' ? (
          <CartPage 
            onBack={() => setView('catalogue')}
            onCheckout={() => {
              setBuyNowProduct(null); // Ensure cart checkout uses cart items
              setView('checkout');
            }}
          />
        ) : (
          <CheckoutForm 
            onBack={() => setView(buyNowProduct ? 'catalogue' : 'cart')}
            onSuccess={() => {
              setBuyNowProduct(null);
              setView('catalogue');
            }}
            directProduct={buyNowProduct}
          />
        )}
      </main>

      <Footer 
        onAdminClick={() => setIsAdminOpen(true)} 
        onTrackingClick={() => setIsTrackingOpen(true)}
        logoUrl={logoUrl}
        onLogoClick={() => setIsLogoExpanded(true)}
      />

      <OrderTrackingModal 
        isOpen={isTrackingOpen}
        onClose={() => setIsTrackingOpen(false)}
        onAuthClick={() => setIsAuthOpen(true)}
      />

      <ProductModal 
        product={selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
        onBuyNow={handleBuyNow}
        onAuthRequired={() => setIsAuthOpen(true)}
      />

      <LogoModal 
        isOpen={isLogoExpanded}
        onClose={() => setIsLogoExpanded(false)}
        logoUrl={logoUrl}
      />

      <ContactButtons />

      <MobileBottomNav 
        onHomeClick={() => setView('catalogue')}
        onCartClick={() => setView('cart')}
        onTrackingClick={() => setIsTrackingOpen(true)}
      />

      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
      />

      {isAdminOpen && isAdmin && (
        <AdminPanel 
          onAdd={fetchProducts} 
          onClose={() => setIsAdminOpen(false)} 
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
        <Toaster 
          position="top-center"
          toastOptions={{
            style: {
              fontSize: '16px',
              padding: '16px 24px',
              borderRadius: '16px',
              fontWeight: '600',
              minWidth: '280px',
              textAlign: 'center',
            },
            duration: 3000,
          }}
          richColors 
          closeButton 
        />
      </CartProvider>
    </AuthProvider>
  );
}
