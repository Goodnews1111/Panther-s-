import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Heart,
  Share2,
  Check,
  ShoppingBag,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
} from 'lucide-react';
import { Product } from '../types/product';
import { CATEGORY_META } from '../data/products';
import { useShop } from '../context/ShopContext';
import { buildWhatsAppItemUrl, formatPrice, getDiscountPercent } from '../utils/format';

interface ProductDrawerProps {
  product: Product | null;
  initialColorIndex?: number;
  onClose: () => void;
  onSelectRelated: (product: Product) => void;
  onOpenCart: () => void;
  onRequireAuth: () => void;
}

export function ProductDrawer({
  product,
  initialColorIndex = 0,
  onClose,
  onSelectRelated,
  onOpenCart,
  onRequireAuth,
}: ProductDrawerProps) {
  const { products, addToCart, isWishlisted, toggleWishlist, showToast } = useShop();
  const [selectedColorIdx, setSelectedColorIdx] = useState(initialColorIndex);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [addedJustNow, setAddedJustNow] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedColorIdx(Math.min(initialColorIndex, product.colors.length - 1));
    setSelectedSize(product.sizes[Math.min(1, product.sizes.length - 1)] || product.sizes[0]);
    setQuantity(1);
    setAddedJustNow(false);
  }, [product, initialColorIndex]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [product, onClose]);

  const relatedItems = useMemo(() => {
    if (!product) return [];
    const otherCats = products.filter((p) => p.id !== product.id && p.category !== product.category);
    const sameCat = products.filter((p) => p.id !== product.id && p.category === product.category);
    return [...otherCats.slice(0, 3), ...sameCat.slice(0, 1)].slice(0, 4);
  }, [product, products]);

  const handleShareItem = async () => {
    if (!product) return;
    const url = `${window.location.origin}${window.location.pathname}?item=${encodeURIComponent(
      product.id
    )}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: `${product.name} — ${formatPrice(product.price)}`,
          url,
        });
        return;
      } catch {
        // Fallback
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast('Direct product link copied');
    } catch {
      showToast('Unable to copy link');
    }
  };

  const handleAdd = () => {
    if (!product) return;
    const color = product.colors[selectedColorIdx] ?? product.colors[0];
    addToCart(product, selectedSize, color, quantity);
    setAddedJustNow(true);
    window.setTimeout(() => setAddedJustNow(false), 1400);
  };

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ y: '100%', opacity: 0.7 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 340 }}
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white text-[#111111] shadow-2xl sm:rounded-3xl"
          >
            <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
              <div className="h-1 w-10 rounded-full bg-stone-300" />
            </div>

            <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3 sm:px-6">
              <div className="flex items-center gap-1.5">
                <span className="rounded-full bg-[#F6F5F2] px-2.5 py-1 text-[11px] font-semibold text-stone-600">
                  {CATEGORY_META[product.category].label}
                </span>
                <span className="text-stone-300">/</span>
                <span className="rounded-full bg-[#FBF4E4] px-2.5 py-1 text-[11px] font-bold text-[#8D6C22]">
                  {product.subCategory}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleShareItem}
                  aria-label="Share this item"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-stone-700 transition hover:bg-stone-200"
                >
                  <Share2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    const saved = toggleWishlist(product.id);
                    if (!saved) onRequireAuth();
                  }}
                  aria-label="Toggle watchlist"
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
                    isWishlisted(product.id)
                      ? 'bg-[#0A0A0A] text-[#E2B33C]'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${isWishlisted(product.id) ? 'fill-current' : ''}`}
                  />
                </button>
                <button
                  onClick={onClose}
                  aria-label="Close product view"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-stone-700 transition hover:bg-stone-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
              <div className="grid gap-5 md:grid-cols-2">
                <div className="relative aspect-[4/3] max-h-[240px] overflow-hidden rounded-2xl bg-[#F4F3EF] md:aspect-square md:max-h-none">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                  {product.badge && (
                    <span className="absolute top-3 left-3 rounded-full bg-[#0A0A0A] px-3 py-1 text-[10px] font-bold tracking-wider text-[#E2B33C] uppercase">
                      {product.badge}
                    </span>
                  )}
                </div>

                <div className="flex flex-col">
                  <h2 className="text-xl font-extrabold tracking-tight text-[#111111] sm:text-2xl">
                    {product.name}
                  </h2>

                  <div className="mt-2 flex items-baseline gap-2.5">
                    <span className="text-2xl font-extrabold text-[#111111]">
                      {formatPrice(product.price)}
                    </span>
                    {product.originalPrice && (
                      <>
                        <span className="text-sm text-stone-400 line-through">
                          {formatPrice(product.originalPrice)}
                        </span>
                        <span className="rounded-md bg-[#FBF4E4] px-2 py-0.5 text-xs font-bold text-[#8D6C22]">
                          Save {getDiscountPercent(product.price, product.originalPrice)}%
                        </span>
                      </>
                    )}
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-stone-600 sm:text-sm">
                    {product.description}
                  </p>

                  {/* Color Picker */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-stone-500">Color</span>
                      <span className="font-bold text-[#111111]">
                        {product.colors[selectedColorIdx]?.name}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {product.colors.map((c, idx) => (
                        <button
                          key={c.name}
                          onClick={() => setSelectedColorIdx(idx)}
                          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                            selectedColorIdx === idx
                              ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                              : 'border-stone-200 bg-white text-stone-700 hover:border-stone-400'
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-white/40"
                            style={{ backgroundColor: c.hex }}
                          />
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Size Picker */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-stone-500">Select Size</span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-500">
                        <Ruler className="h-3 w-3" />
                        {product.sizeNote}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {product.sizes.map((size) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={`min-w-12 rounded-xl border px-3 py-2 text-xs font-bold transition active:scale-95 ${
                            selectedSize === size
                              ? 'border-[#0A0A0A] bg-[#0A0A0A] text-[#E2B33C] shadow-xs'
                              : 'border-stone-200 bg-[#F6F5F2] text-stone-800 hover:border-stone-400 hover:bg-white'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quantity */}
                  <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#F6F5F2] px-3.5 py-2.5">
                    <span className="text-xs font-semibold text-stone-600">Quantity</span>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-extrabold">{quantity}</span>
                      <button
                        onClick={() => setQuantity((q) => q + 1)}
                        aria-label="Increase quantity"
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-1.5 text-xs text-stone-600">
                    {product.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#C89D3C]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {relatedItems.length > 0 && (
                <div className="mt-6 border-t border-stone-100 pt-4">
                  <p className="mb-2.5 text-xs font-bold tracking-wide text-stone-500 uppercase">
                    Pairs Well With
                  </p>
                  <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
                    {relatedItems.map((rel) => (
                      <button
                        key={rel.id}
                        onClick={() => onSelectRelated(rel)}
                        className="flex w-44 shrink-0 items-center gap-2 rounded-xl border border-stone-200/80 bg-[#F6F5F2] p-2 text-left transition hover:border-[#111111]/40 hover:bg-white"
                      >
                        <img
                          src={rel.image}
                          alt={rel.name}
                          className="h-12 w-12 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[10px] font-semibold text-[#8D6C22]">
                            {rel.subCategory}
                          </p>
                          <p className="truncate text-[11px] font-semibold text-[#111111]">
                            {rel.name}
                          </p>
                          <p className="text-[10px] font-medium text-stone-400">Tap to view</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pb-safe border-t border-stone-200/80 bg-white px-4 pt-3 sm:px-6 sm:pb-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={handleAdd}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold shadow-sm transition active:scale-[0.98] ${
                    addedJustNow
                      ? 'bg-[#C89D3C] text-[#0A0A0A]'
                      : 'bg-[#0A0A0A] text-white hover:bg-[#232323]'
                  }`}
                >
                  {addedJustNow ? (
                    <>
                      <Check className="h-4 w-4" />
                      Added to Bag!
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      Add to Bag • {formatPrice(product.price * quantity)}
                    </>
                  )}
                </button>

                {addedJustNow ? (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenCart();
                    }}
                    className="rounded-full border border-[#0A0A0A] px-4 py-3 text-xs font-bold text-[#0A0A0A] hover:bg-stone-100"
                  >
                    View Bag
                  </button>
                ) : (
                  <a
                    href={buildWhatsAppItemUrl(
                      product,
                      selectedSize,
                      product.colors[selectedColorIdx] ?? product.colors[0]
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-3 text-xs font-bold text-[#111111] transition hover:border-[#0A0A0A]"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-700" />
                    <span className="hidden sm:inline">Ask on WhatsApp</span>
                    <span className="sm:hidden">Ask</span>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
