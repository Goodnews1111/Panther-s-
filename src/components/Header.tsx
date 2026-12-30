import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Search, ShoppingBag, Heart, Share2, X, Bell, Check, UserPlus, LogIn } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { useShop } from '../context/ShopContext';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenClientAuth: (mode: 'signin' | 'signup') => void;
  onOpenNotifications: () => void;
  onResetHome: () => void;
}

const QUICK_SEARCH_TERMS = [
  'Sneakers',
  'Loafers',
  'Corporate',
  'Cargo',
  'Boxers',
  'Hoodie',
  'Tee',
];

export function Header({
  searchQuery,
  onSearchChange,
  onOpenCart,
  onOpenWishlist,
  onOpenClientAuth,
  onOpenNotifications,
  onResetHome,
}: HeaderProps) {
  const { cartCount, wishlist, activeClient, unreadNotificationsCount, showToast } = useShop();
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [copiedStore, setCopiedStore] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (mobileSearchOpen) {
      window.setTimeout(() => mobileInputRef.current?.focus(), 60);
    }
  }, [mobileSearchOpen]);

  const handleShareStore = async () => {
    const url = window.location.origin + window.location.pathname;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${STORE_CONFIG.brandName} — ${STORE_CONFIG.brandSubtitle}`,
          text: STORE_CONFIG.tagline,
          url,
        });
        return;
      } catch {
        // Fallback
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedStore(true);
      showToast('Store link copied — ready to share');
      setTimeout(() => setCopiedStore(false), 1800);
    } catch {
      showToast('Copy the URL from your browser bar to share');
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0A0D]/92 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3.5 sm:h-[62px] sm:px-6">
        {/* Brand Crest (Contact button removed from navbar as requested) */}
        <button
          onClick={onResetHome}
          className="group flex min-w-0 items-center gap-2 text-left focus:outline-none sm:gap-2.5"
        >
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-xl bg-[#060606] ring-1 ring-[#C89D3C]/50 transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-10">
            <img
              src={STORE_CONFIG.logoPath}
              alt={STORE_CONFIG.brandName}
              className="h-full w-full scale-[1.22] object-cover object-top"
            />
          </div>
          <div className="leading-tight">
            <span className="font-brand block text-sm font-bold tracking-[0.16em] text-white sm:text-lg">
              {STORE_CONFIG.brandName}
            </span>
            <span className="block text-[9px] font-medium tracking-[0.12em] text-[#C89D3C] uppercase sm:text-[10px]">
              {STORE_CONFIG.brandSubtitle}
            </span>
          </div>
        </button>

        {/* Desktop Search Bar */}
        <div ref={searchWrapRef} className="relative hidden max-w-md flex-1 md:block">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search footwear, corporate wears, trousers, boxers..."
            className="w-full rounded-full border border-white/12 bg-white/7 py-2 pr-9 pl-10 text-sm text-white placeholder:text-stone-400 transition focus:border-[#C89D3C] focus:bg-[#141418] focus:outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-0.5 text-stone-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          {searchFocused && (
            <div className="absolute top-full right-0 left-0 mt-2 rounded-2xl border border-white/12 bg-[#141418] p-3 shadow-2xl">
              <p className="mb-2 text-[11px] font-semibold tracking-wider text-stone-400 uppercase">
                Quick search
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_SEARCH_TERMS.map((term) => (
                  <button
                    key={term}
                    onMouseDown={() => {
                      onSearchChange(term);
                      setSearchFocused(false);
                    }}
                    className="rounded-full border border-white/10 bg-white/6 px-3 py-1 text-xs font-medium text-stone-200 transition hover:border-[#C89D3C] hover:bg-[#C89D3C] hover:text-[#08080A]"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Actions: Search (mobile), Share, Saved, Sign Up / Alerts, and Bag */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setMobileSearchOpen((v) => !v)}
            aria-label="Search products"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition md:hidden ${
              mobileSearchOpen || searchQuery
                ? 'border-[#C89D3C] bg-[#C89D3C]/15 text-[#E2B33C]'
                : 'border-white/12 bg-white/5 text-stone-200'
            }`}
          >
            {mobileSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>

          <button
            onClick={handleShareStore}
            aria-label="Share store link"
            title="Share store link"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/5 text-stone-200 transition hover:border-[#C89D3C]/60 hover:text-[#E2B33C] sm:inline-flex"
          >
            {copiedStore ? (
              <Check className="h-4 w-4 text-[#E2B33C]" />
            ) : (
              <Share2 className="h-4 w-4" />
            )}
          </button>

          <button
            onClick={onOpenWishlist}
            aria-label="Saved items"
            className="relative hidden h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/5 text-stone-200 transition hover:border-[#C89D3C]/60 hover:text-[#E2B33C] md:inline-flex"
          >
            <Heart className="h-4 w-4" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C89D3C] px-1 text-[10px] font-bold text-[#08080A]">
                {wishlist.length}
              </span>
            )}
          </button>

          {/* Sign In / Sign Up beside Bag — becomes Alerts bell once logged in */}
          {activeClient ? (
            <button
              onClick={onOpenNotifications}
              aria-label="Account and drop alerts"
              title={`Signed in as ${activeClient.fullName}`}
              className="relative inline-flex h-9 items-center gap-1.5 rounded-full border border-[#C89D3C]/55 bg-[#C89D3C]/12 px-2.5 text-xs font-semibold text-[#E2B33C] transition hover:bg-[#C89D3C] hover:text-[#08080A] sm:px-3.5"
            >
              <Bell className="h-4 w-4" />
              <span className="hidden max-w-[90px] truncate sm:inline">
                {activeClient.fullName.split(' ')[0]}
              </span>
              {unreadNotificationsCount > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E2B33C] px-1 text-[10px] font-extrabold text-[#08080A]">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onOpenClientAuth('signin')}
                className="hidden h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-semibold text-stone-200 transition hover:border-[#C89D3C]/60 hover:text-[#E2B33C] sm:inline-flex"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </button>
              <button
                onClick={() => onOpenClientAuth('signup')}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#C89D3C]/60 bg-[#C89D3C]/10 px-2.5 text-[11px] font-bold text-[#E2B33C] transition hover:bg-[#C89D3C] hover:text-[#08080A] active:scale-95 sm:px-3.5 sm:text-xs"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span className="sm:hidden">Account</span>
                <span className="hidden sm:inline">Sign Up</span>
              </button>
            </div>
          )}

          <button
            onClick={onOpenCart}
            aria-label="Open bag"
            className="relative inline-flex h-9 items-center gap-1.5 rounded-full bg-[#C89D3C] px-3 text-xs font-bold text-[#08080A] transition hover:bg-[#E2B33C] active:scale-95 sm:px-3.5"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#08080A] px-1 text-[10px] font-bold text-[#E2B33C]">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Smooth Slide-Down Mobile Search Bar */}
      <AnimatePresence>
        {(mobileSearchOpen || Boolean(searchQuery)) && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-white/10 bg-[#0D0D12] px-3.5 md:hidden"
          >
            <div className="py-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  ref={mobileInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search footwear, corporate wears, boxers..."
                  className="w-full rounded-full border border-white/15 bg-white/8 py-2 pr-9 pl-10 text-sm text-white placeholder:text-stone-400 focus:border-[#C89D3C] focus:bg-[#14141A] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-0.5 text-stone-400"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-0.5">
                {QUICK_SEARCH_TERMS.map((term) => (
                  <button
                    key={term}
                    onClick={() => onSearchChange(term)}
                    className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-stone-300 active:bg-[#C89D3C] active:text-[#08080A]"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Gold Scroll Progress Line */}
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="h-[2px] w-full bg-gradient-to-r from-[#8D6C22] via-[#E2B33C] to-[#C89D3C]"
      />
    </header>
  );
}
