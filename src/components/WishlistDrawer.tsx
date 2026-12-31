import { AnimatePresence, motion } from 'framer-motion';
import { X, Heart, ArrowUpRight, Trash2, Lock, LogIn } from 'lucide-react';
import { Product } from '../types/product';
import { useShop } from '../context/ShopContext';
import { formatPrice } from '../utils/format';

interface WishlistDrawerProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onOpenClientAuth: () => void;
}

export function WishlistDrawer({
  open,
  onClose,
  onSelectProduct,
  onOpenClientAuth,
}: WishlistDrawerProps) {
  const { products, wishlist, activeClient, toggleWishlist } = useShop();
  const savedProducts = activeClient ? products.filter((p) => wishlist.includes(p.id)) : [];

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0E1116]/55 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 340 }}
            aria-label="Watchlist"
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-white text-[#111111] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 fill-[#C89D3C] text-[#C89D3C]" />
                <h2 className="text-lg font-extrabold text-[#111315]">
                  Watchlist {activeClient ? `(${savedProducts.length})` : ''}
                </h2>
              </div>
              <button
                onClick={onClose}
                aria-label="Close watchlist"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {!activeClient ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#0A0A0A] text-[#E2B33C] ring-2 ring-[#C89D3C]/35">
                    <Lock className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 text-base font-extrabold text-[#111111]">
                    Registered Clients Only
                  </h3>
                  <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-stone-500">
                    Sign in or register as a Panther client to save your favorite footwear,
                    corporate wears, trousers, and boxers to your personal watchlist.
                  </p>
                  <button
                    onClick={() => {
                      onClose();
                      onOpenClientAuth();
                    }}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0A0A0A] px-6 py-3 text-xs font-bold tracking-wide text-white uppercase transition hover:bg-[#C89D3C] hover:text-[#0A0A0A]"
                  >
                    <LogIn className="h-4 w-4" />
                    Sign In / Sign Up
                  </button>
                </div>
              ) : savedProducts.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F7F6F3] text-stone-400">
                    <Heart className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#111315]">
                    Your watchlist is empty
                  </h3>
                  <p className="mt-1 max-w-xs text-xs text-stone-500">
                    Tap the heart icon on any item to save favorites to your account while you
                    browse.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {savedProducts.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-3 rounded-2xl border border-stone-200/80 p-2.5 transition hover:border-[#C89D3C]/60"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-18 w-18 shrink-0 rounded-xl bg-[#F4F2ED] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-bold tracking-wider text-[#8D6C22] uppercase">
                          {product.subCategory}
                        </p>
                        <h4 className="truncate text-xs font-bold text-[#111315] sm:text-sm">
                          {product.name}
                        </h4>
                        <p className="mt-0.5 text-sm font-extrabold text-[#111315]">
                          {formatPrice(product.price)}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <button
                          onClick={() => toggleWishlist(product.id)}
                          aria-label="Remove from watchlist"
                          className="p-1 text-stone-400 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            onClose();
                            onSelectProduct(product);
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-[#0A0A0A] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#C89D3C] hover:text-[#0A0A0A]"
                        >
                          Pick Size
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
