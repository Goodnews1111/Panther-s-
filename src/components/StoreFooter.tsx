import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import {
  ArrowUp,
  Instagram,
  MessageCircle,
  Phone,
  RotateCcw,
  Share2,
  Truck,
  ShieldCheck,
  Ruler,
  X,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { CATEGORY_META, CATEGORY_ORDER } from '../data/products';
import { CategoryFilter, Product, ProductCategory } from '../types/product';
import { buildDirectWhatsAppChatUrl } from '../utils/format';
import { useShop } from '../context/ShopContext';

interface StoreFooterProps {
  products: Product[];
  onExploreCategory: (category: ProductCategory) => void;
  onSelectAll: (cat: CategoryFilter) => void;
  onSelectProduct: (product: Product) => void;
  onOpenSellerInfo: () => void;
  onOpenSellerStudio: () => void;
  onReplayIntro: () => void;
}

function CountUpStat({
  target,
  suffix = '',
  label,
}: {
  target: number;
  suffix?: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1100;
    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, target]);

  return (
    <div ref={ref} className="text-center">
      <p className="text-xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
        {value.toLocaleString()}
        <span className="text-[#E2B33C]">{suffix}</span>
      </p>
      <p className="mt-1 text-[9px] font-semibold tracking-[0.12em] text-stone-400 uppercase sm:mt-1.5 sm:text-[11px] sm:tracking-[0.18em]">
        {label}
      </p>
    </div>
  );
}

export function StoreFooter({
  products,
  onExploreCategory,
  onSelectAll,
  onSelectProduct,
  onOpenSellerInfo,
  onOpenSellerStudio,
  onReplayIntro,
}: StoreFooterProps) {
  const { showToast } = useShop();
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
      showToast('Store link copied — ready to share');
    } catch {
      showToast('Copy the URL from your browser bar');
    }
  };

  const lookbookItems = products.slice(0, 6);

  return (
    <>
      {/* Pre-Footer Brand Impact Numbers + 6-Photo Lookbook Band (inspired by the video) */}
      <section className="border-t border-white/10 bg-[#0B0B0E] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Animated Count-Up Stats Row */}
          <div className="mx-auto grid max-w-3xl grid-cols-3 gap-4 sm:gap-8">
            <CountUpStat target={1200} suffix="+" label="Orders Delivered" />
            <CountUpStat target={500} suffix="+" label="Returning Clients" />
            <CountUpStat target={100} suffix="%" label="Quality Checked" />
          </div>

          {/* 6-Tile Interactive Lookbook Strip */}
          <div className="mt-10 grid grid-cols-3 gap-2 sm:mt-14 sm:grid-cols-6 sm:gap-3">
            {lookbookItems.map((item, idx) => (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                whileHover={{ y: -5 }}
                onClick={() => onSelectProduct(item)}
                aria-label={`View ${item.name}`}
                className="group relative aspect-[3/4] overflow-hidden rounded-xl bg-[#18181D] ring-1 ring-white/10 transition hover:ring-[#C89D3C]/70"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/0 transition duration-300 group-hover:bg-black/30" />
              </motion.button>
            ))}
          </div>

          {/* Follow / Contact Pill */}
          <div className="mt-8 flex justify-center">
            <a
              href={buildDirectWhatsAppChatUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-2.5 text-xs font-bold tracking-[0.14em] text-white uppercase transition hover:border-[#C89D3C] hover:bg-[#C89D3C] hover:text-[#08080A]"
            >
              <Instagram className="h-3.5 w-3.5" />
              {STORE_CONFIG.instagramHandle} • Message Directly
            </a>
          </div>
        </div>
      </section>

      {/* Main Multi-Column Fashion Footer */}
      <footer className="relative overflow-hidden border-t border-white/10 bg-[#060606] text-stone-300">
        <div className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:px-6 md:pb-8 lg:pt-16">
          <div className="grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-12 lg:gap-10">
            {/* Column 1: Brand Crest, Bio & Socials */}
            <div className="col-span-2 lg:col-span-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#060606] ring-1 ring-[#C89D3C]/50">
                  <img
                    src={STORE_CONFIG.logoPath}
                    alt={STORE_CONFIG.brandName}
                    className="h-full w-full scale-[1.2] object-cover object-top"
                  />
                </div>
                <div>
                  <p className="font-brand text-lg font-bold tracking-[0.18em] text-white">
                    {STORE_CONFIG.brandName}
                  </p>
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-[#C89D3C] uppercase">
                    {STORE_CONFIG.brandSubtitle}
                  </p>
                </div>
              </div>

              <p className="mt-4 max-w-xs text-xs leading-relaxed text-stone-400">
                {STORE_CONFIG.tagline}
              </p>

              <div className="mt-5 flex items-center gap-2.5">
                <a
                  href={buildDirectWhatsAppChatUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-stone-200 transition hover:border-[#C89D3C] hover:bg-[#C89D3C] hover:text-[#08080A]"
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
                <button
                  onClick={onOpenSellerInfo}
                  aria-label="Instagram & Contact"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-stone-200 transition hover:border-[#C89D3C] hover:bg-[#C89D3C] hover:text-[#08080A]"
                >
                  <Instagram className="h-4 w-4" />
                </button>
                <button
                  onClick={handleShareStore}
                  aria-label="Share Store"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-stone-200 transition hover:border-[#C89D3C] hover:bg-[#C89D3C] hover:text-[#08080A]"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Column 2: Shop Collections */}
            <div className="col-span-1 lg:col-span-3">
              <h3 className="text-[11px] font-bold tracking-[0.2em] text-white uppercase">
                Collections
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs text-stone-400">
                <li>
                  <button
                    onClick={() => {
                      onSelectAll('all');
                      document
                        .getElementById('catalog-section')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="transition hover:text-[#E2B33C]"
                  >
                    All Products
                  </button>
                </li>
                {CATEGORY_ORDER.map((catId) => (
                  <li key={catId}>
                    <button
                      onClick={() => onExploreCategory(catId)}
                      className="transition hover:text-[#E2B33C]"
                    >
                      {CATEGORY_META[catId].label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Customer Help & Experience */}
            <div className="col-span-1 lg:col-span-2">
              <h3 className="text-[11px] font-bold tracking-[0.2em] text-white uppercase">
                Customer Care
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs text-stone-400">
                <li>
                  <button
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1.5 transition hover:text-[#E2B33C]"
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    Size &amp; Fit Guide
                  </button>
                </li>
                <li>
                  <button
                    onClick={onOpenSellerInfo}
                    className="transition hover:text-[#E2B33C]"
                  >
                    Delivery &amp; Ordering
                  </button>
                </li>
                <li>
                  <button
                    onClick={handleShareStore}
                    className="transition hover:text-[#E2B33C]"
                  >
                    Share Store Link
                  </button>
                </li>
                <li>
                  <button
                    onClick={onReplayIntro}
                    className="inline-flex items-center gap-1.5 transition hover:text-[#E2B33C]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Replay Intro
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 4: Direct Contact & Guarantees */}
            <div className="col-span-2 lg:col-span-3">
              <h3 className="text-[11px] font-bold tracking-[0.2em] text-white uppercase">
                Direct Order Line
              </h3>
              <div className="mt-4 space-y-3 rounded-2xl border border-white/10 bg-[#101014] p-4 text-xs">
                <div className="flex items-center gap-2.5 text-stone-300">
                  <Phone className="h-4 w-4 shrink-0 text-[#C89D3C]" />
                  <span>{STORE_CONFIG.phoneDisplay}</span>
                </div>
                <div className="flex items-center gap-2.5 text-stone-400">
                  <Truck className="h-4 w-4 shrink-0 text-[#C89D3C]" />
                  <span>Fast nationwide dispatch</span>
                </div>
                <div className="flex items-center gap-2.5 text-stone-400">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#C89D3C]" />
                  <span>Tap any item, pick size &amp; order via WhatsApp</span>
                </div>
                <a
                  href={buildDirectWhatsAppChatUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-[#C89D3C] py-2.5 text-xs font-extrabold text-[#08080A] transition hover:bg-[#E2B33C]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Oversized Architectural Streetwear Wordmark (fluid so it never clips on 360px phones) */}
          <div className="mt-10 overflow-hidden border-t border-white/10 pt-6 text-center select-none sm:mt-12 sm:pt-8">
            <p className="font-brand text-[clamp(2.25rem,11.5vw,7.5rem)] leading-none font-bold tracking-[0.16em] text-white/[0.06] uppercase sm:tracking-[0.24em]">
              {STORE_CONFIG.brandName}
            </p>
          </div>

          {/* Bottom Legal & Discreet Seller Panel Bar */}
          <div className="mt-6 flex flex-col items-center justify-between gap-2.5 border-t border-white/10 pt-5 text-center text-[11px] text-stone-500 sm:flex-row sm:text-left">
            <p>
              © {new Date().getFullYear()} {STORE_CONFIG.brandName} — {STORE_CONFIG.brandSubtitle}.
              All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <span>{STORE_CONFIG.deliveryNote}</span>
              <button
                onClick={onOpenSellerStudio}
                className="text-stone-600 transition hover:text-stone-300"
              >
                Manage Store
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Circular Back-to-Top Button (like the Materia video) */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 12 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="fixed right-4 bottom-20 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-[#C89D3C]/50 bg-[#0A0A0E]/90 text-[#E2B33C] shadow-xl backdrop-blur-md transition hover:bg-[#C89D3C] hover:text-[#08080A] md:right-6 md:bottom-6"
          >
            <ArrowUp className="h-4 w-4 stroke-[2.5]" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Interactive Size & Fit Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSizeGuideOpen(false)}
              className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              className="relative z-10 w-full max-w-md rounded-t-3xl bg-white p-6 text-[#111111] shadow-2xl sm:rounded-3xl"
            >
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <h3 className="text-base font-extrabold">Size &amp; Fit Guide</h3>
                <button
                  onClick={() => setSizeGuideOpen(false)}
                  aria-label="Close size guide"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 space-y-3 text-xs text-stone-600">
                <div className="rounded-xl bg-[#F6F5F2] p-3">
                  <p className="font-bold text-[#111111]">Footwear (EU 40 – EU 45)</p>
                  <p className="mt-0.5">Standard EU sizing. For wider feet, go +1 size up.</p>
                </div>
                <div className="rounded-xl bg-[#F6F5F2] p-3">
                  <p className="font-bold text-[#111111]">Corporate &amp; Casual Wears (S – XXL)</p>
                  <p className="mt-0.5">True to chest size. Boxy tees &amp; hoodies carry a relaxed drape.</p>
                </div>
                <div className="rounded-xl bg-[#F6F5F2] p-3">
                  <p className="font-bold text-[#111111]">Trousers (Waist 28 – 38)</p>
                  <p className="mt-0.5">Measured in waist inches. Tap any trouser to confirm exact fit notes.</p>
                </div>
                <div className="rounded-xl bg-[#F6F5F2] p-3">
                  <p className="font-bold text-[#111111]">Boxers &amp; Trunks (S – XXL)</p>
                  <p className="mt-0.5">Stretch waistband fits comfortably true to waist size.</p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
