import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, SearchX } from 'lucide-react';
import { ShopProvider, useShop } from './context/ShopContext';
import { CategoryFilter, Product, ProductCategory, SortOption } from './types/product';
import { STORE_CONFIG } from './config/store';
import { CATEGORY_META } from './data/products';
import { PantherIntro } from './components/PantherIntro';
import { WelcomeDropBanner } from './components/WelcomeDropBanner';
import { SectionHeading } from './components/SectionHeading';
import { pantherSoundtrack } from './utils/soundtrack';
import { Header } from './components/Header';
import { HeroDealsStrip } from './components/HeroDealsStrip';
import { CategoryBar } from './components/CategoryBar';
import { ProductCard } from './components/ProductCard';
import { ProductDrawer } from './components/ProductDrawer';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { SellerStudioModal } from './components/SellerStudioModal';
import { SellerInfoModal } from './components/SellerInfoModal';
import { ClientAuthMode, ClientPortalModal } from './components/ClientPortalModal';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { StoreFooter } from './components/StoreFooter';
import { BottomNav } from './components/BottomNav';

// Smooth atmospheric backdrop tone that transitions when switching departments
const CATEGORY_BACKDROPS: Record<CategoryFilter, string> = {
  all: 'bg-[#121217]',
  featured: 'bg-[#121217]',
  footwear: 'bg-[#0E131A]',
  corporate: 'bg-[#17120F]',
  casual: 'bg-[#101714]',
  trousers: 'bg-[#161512]',
  boxers: 'bg-[#12121C]',
};

function StorefrontContent() {
  const { products, recentlyViewed, markViewed, toastMessage } = useShop();

  const [introKey, setIntroKey] = useState(0);
  const [showIntro, setShowIntro] = useState(true);
  const [showWelcomeDrop, setShowWelcomeDrop] = useState(false);

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [activeSubType, setActiveSubType] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [preferredColorIndex, setPreferredColorIndex] = useState(0);

  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [sellerStudioOpen, setSellerStudioOpen] = useState(false);
  const [sellerInfoOpen, setSellerInfoOpen] = useState(false);
  const [clientPortalOpen, setClientPortalOpen] = useState(false);
  const [clientAuthMode, setClientAuthMode] = useState<ClientAuthMode>('signin');
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Shareable item links (?item=...), hidden VIP registration (?vip=join), and seller panel (?seller=admin)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    const sharedId = params.get('item');
    if (sharedId) {
      const found = products.find((p) => p.id === sharedId);
      if (found) {
        setSelectedProduct(found);
        markViewed(found.id);
      }
    }

    if (params.get(STORE_CONFIG.clientInviteParam) === STORE_CONFIG.clientInviteValue) {
      setClientAuthMode('signup');
      setClientPortalOpen(true);
    }

    if (params.get('seller') === 'admin') {
      setSellerStudioOpen(true);
    }
  }, [products, markViewed]);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    // Drop the top-arrow welcome box immediately as the main page opens
    window.setTimeout(() => setShowWelcomeDrop(true), 120);
  }, []);

  const handleDismissWelcome = useCallback(() => {
    setShowWelcomeDrop(false);
    // Smoothly fade the soundtrack out right as the welcome notification leaves
    pantherSoundtrack.fadeOutAndStop(1050);
  }, []);

  const handleReplayIntro = () => {
    window.scrollTo({ top: 0 });
    setShowWelcomeDrop(false);
    // Start synchronously inside user click so Chrome/Safari NEVER blocks Replay Intro audio!
    pantherSoundtrack.start(true);
    setIntroKey((k) => k + 1);
    setShowIntro(true);
  };

  const handleSelectCategory = (cat: CategoryFilter) => {
    setActiveCategory(cat);
    setActiveSubType(null);
  };

  const handleExploreCategory = (cat: ProductCategory, subType?: string) => {
    setActiveCategory(cat);
    setActiveSubType(subType ?? null);
    const el = document.getElementById('catalog-section');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleOpenProduct = (product: Product, colorIdx = 0) => {
    setPreferredColorIndex(colorIdx);
    setSelectedProduct(product);
    markViewed(product.id);
  };

  const handleResetHome = () => {
    setActiveCategory('all');
    setActiveSubType(null);
    setSearchQuery('');
    setSortBy('featured');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScrollToCatalog = () => {
    const el = document.getElementById('catalog-section');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const availableSubTypes = useMemo(() => {
    const base =
      activeCategory === 'all'
        ? products
        : activeCategory === 'featured'
          ? products.filter((p) => p.featured)
          : products.filter((p) => p.category === activeCategory);

    return Array.from(new Set(base.map((p) => p.subCategory)));
  }, [products, activeCategory]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((product) => {
      if (activeCategory === 'featured' && !product.featured) return false;
      if (
        activeCategory !== 'all' &&
        activeCategory !== 'featured' &&
        product.category !== activeCategory
      ) {
        return false;
      }

      if (
        activeSubType &&
        product.subCategory.toLowerCase() !== activeSubType.toLowerCase()
      ) {
        return false;
      }

      if (q) {
        const haystack = `${product.name} ${product.category} ${product.subCategory} ${
          product.description
        } ${product.colors.map((c) => c.name).join(' ')} ${product.badge ?? ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'newest':
        sorted.sort(
          (a, b) =>
            new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
        );
        break;
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      default:
        break;
    }

    return sorted;
  }, [products, activeCategory, activeSubType, searchQuery, sortBy]);

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [recentlyViewed, products]
  );

  const hasActiveFilters =
    activeCategory !== 'all' || activeSubType !== null || Boolean(searchQuery.trim());

  return (
    <>
      {showIntro && (
        <PantherIntro key={introKey} onComplete={handleIntroComplete} />
      )}

      <WelcomeDropBanner
        visible={showWelcomeDrop}
        onDismiss={handleDismissWelcome}
      />

      <motion.div
        animate={{
          scale: showIntro ? 0.96 : 1,
          opacity: showIntro ? 0.85 : 1,
        }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="min-h-screen overflow-x-clip bg-[#08080A] text-[#F5F4F0]"
      >
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenCart={() => setCartOpen(true)}
          onOpenWishlist={() => setWishlistOpen(true)}
          onOpenClientAuth={(mode) => {
            setClientAuthMode(mode);
            setClientPortalOpen(true);
          }}
          onOpenNotifications={() => setNotificationsOpen(true)}
          onResetHome={handleResetHome}
        />

        {!searchQuery.trim() && (
          <HeroDealsStrip
            products={products}
            onSelectProduct={(p) => handleOpenProduct(p)}
            onExploreCategory={handleExploreCategory}
            onOpenSellerInfo={() => setSellerInfoOpen(true)}
          />
        )}

        <CategoryBar
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
          activeSubType={activeSubType}
          onSelectSubType={setActiveSubType}
          availableSubTypes={availableSubTypes}
          sortBy={sortBy}
          onSortChange={setSortBy}
          products={products}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetHome}
        />

        {/* Category-Reactive Atmospheric Gallery Section (smoothly transitions background mood) */}
        <div
          className={`transition-colors duration-700 ease-out ${CATEGORY_BACKDROPS[activeCategory]}`}
        >
          <main className="mx-auto max-w-7xl px-3.5 pt-8 pb-12 sm:px-6 sm:pt-14 sm:pb-18">
            {!searchQuery.trim() && (
              <motion.div
                key={`${activeCategory}-${activeSubType ?? 'all'}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
              >
                <SectionHeading
                  title={
                    activeSubType ??
                    (activeCategory === 'all' || activeCategory === 'featured'
                      ? 'Featured Collection'
                      : CATEGORY_META[activeCategory].label)
                  }
                  subtitle="Tap any photo to reveal price, sizes, and colours"
                />
              </motion.div>
            )}

            {searchQuery.trim() && (
              <div className="mb-6">
                <p className="text-xs font-medium text-stone-400 sm:text-sm">
                  Showing <strong className="text-white">{filteredProducts.length}</strong>{' '}
                  {filteredProducts.length === 1 ? 'item' : 'items'} for{' '}
                  <span className="font-bold text-[#E2B33C]">&ldquo;{searchQuery}&rdquo;</span>
                </p>
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/4 px-6 py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/8 text-stone-400">
                  <SearchX className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-base font-bold text-white">
                  No items in this type yet
                </h3>
                <p className="mt-1 max-w-sm text-xs text-stone-400">
                  Reset filters to explore all available footwear, corporate wears, casual fits,
                  trousers, and boxers.
                </p>
                <button
                  onClick={handleResetHome}
                  className="mt-5 rounded-full bg-[#C89D3C] px-6 py-2.5 text-xs font-bold text-[#08080A] transition hover:bg-[#E2B33C]"
                >
                  Show All Items
                </button>
              </div>
            ) : (
              <motion.div
                layout
                className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4"
              >
                <AnimatePresence mode="popLayout">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onSelect={(p, colorIdx) => handleOpenProduct(p, colorIdx)}
                      onRequireAuth={() => {
                        setClientAuthMode('signin');
                        setClientPortalOpen(true);
                      }}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}

            {/* Recently Viewed Strip (Image-only thumbnails) */}
            {recentlyViewedProducts.length > 0 && (
              <section className="mt-14 border-t border-white/10 pt-8">
                <div className="mb-4 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#C89D3C]" />
                  <h2 className="text-xs font-bold tracking-[0.16em] text-stone-300 uppercase">
                    Recently Viewed
                  </h2>
                </div>
                <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
                  {recentlyViewedProducts.map((item) => (
                    <motion.button
                      key={item.id}
                      whileHover={{ y: -4 }}
                      onClick={() => handleOpenProduct(item)}
                      aria-label={`View ${item.name}`}
                      className="group aspect-[3/4] w-28 shrink-0 overflow-hidden rounded-xl bg-[#1C1C22] ring-1 ring-white/12 transition hover:ring-[#C89D3C]/70 sm:w-32"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </motion.button>
                  ))}
                </div>
              </section>
            )}
          </main>
        </div>

        {/* Full Streetwear Stats, Lookbook Row, Multi-Column Footer & Back-to-Top */}
        <StoreFooter
          products={products}
          onExploreCategory={(cat) => handleExploreCategory(cat)}
          onSelectAll={handleSelectCategory}
          onSelectProduct={(p) => handleOpenProduct(p)}
          onOpenSellerInfo={() => setSellerInfoOpen(true)}
          onReplayIntro={handleReplayIntro}
        />

        <BottomNav
          activeCategory={activeCategory}
          onGoHome={handleResetHome}
          onOpenExplore={handleScrollToCatalog}
          onOpenWishlist={() => setWishlistOpen(true)}
          onOpenCart={() => setCartOpen(true)}
          onOpenSellerInfo={() => setSellerInfoOpen(true)}
          onOpenNotifications={() => setNotificationsOpen(true)}
        />

        <ProductDrawer
          product={selectedProduct}
          initialColorIndex={preferredColorIndex}
          onClose={() => setSelectedProduct(null)}
          onSelectRelated={(p) => handleOpenProduct(p)}
          onOpenCart={() => setCartOpen(true)}
          onRequireAuth={() => {
            setClientAuthMode('signin');
            setClientPortalOpen(true);
          }}
        />

        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

        <WishlistDrawer
          open={wishlistOpen}
          onClose={() => setWishlistOpen(false)}
          onSelectProduct={(p) => handleOpenProduct(p)}
          onOpenClientAuth={() => {
            setClientAuthMode('signin');
            setClientPortalOpen(true);
          }}
        />

        <ClientPortalModal
          open={clientPortalOpen}
          initialMode={clientAuthMode}
          onClose={() => setClientPortalOpen(false)}
          onAuthenticated={() => setNotificationsOpen(true)}
        />

        <NotificationsDrawer
          open={notificationsOpen}
          onClose={() => setNotificationsOpen(false)}
          onSelectProduct={(p) => handleOpenProduct(p)}
        />

        <SellerStudioModal
          open={sellerStudioOpen}
          onClose={() => setSellerStudioOpen(false)}
        />

        <SellerInfoModal open={sellerInfoOpen} onClose={() => setSellerInfoOpen(false)} />

        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#141418] px-4 py-2.5 text-xs font-semibold text-white shadow-2xl ring-1 ring-[#C89D3C]/50 md:bottom-6"
            >
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}

export default function App() {
  return (
    <ShopProvider>
      <StorefrontContent />
    </ShopProvider>
  );
}
