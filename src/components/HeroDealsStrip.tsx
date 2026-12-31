import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  MessageCircle,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { CATEGORY_META, CATEGORY_ORDER } from '../data/products';
import { Product, ProductCategory } from '../types/product';
import { SectionHeading } from './SectionHeading';

interface HeroDealsStripProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onExploreCategory: (category: ProductCategory, subType?: string) => void;
  onOpenSellerInfo: () => void;
}

interface HeroSlide {
  id: string;
  indexLabel: string;
  kicker: string;
  flipWord: string;
  subtitle: string;
  category: ProductCategory;
  ctaLabel: string;
  accentGlow: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'footwear',
    indexLabel: '01',
    kicker: 'FOOTWEAR EDITION',
    flipWord: 'STAND OUT.',
    subtitle:
      'Crisp leather sneakers and rich espresso suede loafers built to anchor every fit.',
    category: 'footwear',
    ctaLabel: 'Explore Footwear',
    accentGlow: 'rgba(212, 168, 67, 0.22)',
  },
  {
    id: 'corporate',
    indexLabel: '02',
    kicker: 'CORPORATE TAILORING',
    flipWord: 'COMMAND.',
    subtitle:
      'Sharp pleated drapes and clean office silhouettes tailored for presence in every room.',
    category: 'corporate',
    ctaLabel: 'Explore Corporate',
    accentGlow: 'rgba(180, 130, 70, 0.22)',
  },
  {
    id: 'casual',
    indexLabel: '03',
    kicker: 'STREET & TROUSERS',
    flipWord: 'MOVE FREE.',
    subtitle:
      'Heavyweight boxy tees, 420gsm hoodies, and tapered utility cargos made for effortless motion.',
    category: 'casual',
    ctaLabel: 'Explore Casuals',
    accentGlow: 'rgba(48, 118, 92, 0.24)',
  },
  {
    id: 'boxers',
    indexLabel: '04',
    kicker: 'DAILY ESSENTIALS',
    flipWord: 'STAY READY.',
    subtitle:
      'Breathable stretch cotton packs and earth-tone trunks that start every outfit right.',
    category: 'boxers',
    ctaLabel: 'Explore Essentials',
    accentGlow: 'rgba(120, 132, 180, 0.22)',
  },
];

const TILE_LAYOUT: Record<ProductCategory, string> = {
  footwear: 'col-span-2 aspect-[16/10] sm:aspect-auto sm:row-span-2 lg:col-span-2 lg:row-span-2',
  corporate: 'col-span-1 aspect-[4/5] sm:aspect-auto lg:col-span-2 lg:row-span-1',
  casual: 'col-span-1 aspect-[4/5] sm:aspect-auto',
  trousers: 'col-span-1 aspect-[4/5] sm:aspect-auto',
  boxers: 'col-span-1 aspect-[4/5] sm:aspect-auto',
};

const MARQUEE_ITEMS = [
  'PANTHER FASHION & APPAREL',
  'DRESSED TO STAND OUT',
  'FOOTWEAR',
  'CORPORATE WEARS',
  'CASUAL FITS',
  'TAILORED TROUSERS',
  'PREMIUM BOXERS',
  'TAP ANY PHOTO TO REVEAL DETAILS',
];

const SLIDE_DURATION_MS = 3800;

export function HeroDealsStrip({
  products,
  onSelectProduct,
  onExploreCategory,
  onOpenSellerInfo,
}: HeroDealsStripProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [spotlight, setSpotlight] = useState({ x: 52, y: 38 });

  // Pick a signature product for each slide so the 3D card deck always syncs cleanly
  const slideProducts = useMemo(() => {
    return HERO_SLIDES.map((slide, i) => {
      const match = products.find((p) => p.category === slide.category);
      return match ?? products[i % products.length];
    }).filter(Boolean);
  }, [products]);

  const currentSlide = HERO_SLIDES[activeIdx] ?? HERO_SLIDES[0];

  const nextSlide = useCallback(() => {
    setActiveIdx((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setActiveIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  // Auto-cycle slides unless user is hovering/interacting
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(nextSlide, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, nextSlide]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y });
  };

  // Compute left, center (front), and right cards for the interactive 3D fanned deck
  const deckIndices = useMemo(() => {
    const total = slideProducts.length;
    if (total === 0) return [];
    const prev = (activeIdx - 1 + total) % total;
    const next = (activeIdx + 1) % total;
    return [
      { idx: prev, position: 'left' as const, product: slideProducts[prev] },
      { idx: next, position: 'right' as const, product: slideProducts[next] },
      { idx: activeIdx, position: 'center' as const, product: slideProducts[activeIdx] },
    ];
  }, [activeIdx, slideProducts]);

  return (
    <section className="relative">
      {/* KINETIC INTERACTIVE HERO STAGE */}
      <div className="mx-auto max-w-7xl px-3.5 pt-3.5 sm:px-6 sm:pt-6">
        <div
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="bg-panther-grain relative overflow-hidden rounded-3xl border border-white/12 bg-[#0C0C10] p-5 text-white shadow-2xl sm:p-8 lg:p-11"
        >
          {/* Dynamic Atmospheric Mood Glow (morphs smoothly as slides flip) */}
          <motion.div
            aria-hidden="true"
            animate={{
              background: `radial-gradient(620px circle at ${spotlight.x}% ${spotlight.y}%, ${currentSlide.accentGlow}, transparent 68%)`,
            }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0"
          />

          {/* Subtle rotating architectural gold ring accent behind deck */}
          <motion.div
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full border border-[#C89D3C]/12 border-dashed lg:-right-12 lg:top-1/2 lg:-translate-y-1/2 lg:h-[420px] lg:w-[420px]"
          />

          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-6">
            {/* LEFT COLUMN: Kinetic 3D Flipping Typography & Interactive Controls */}
            <div className="lg:col-span-7">
              {/* Animated Slide Counter + Morphing Kicker */}
              <div className="mb-3.5 flex items-center gap-3">
                <span className="inline-flex items-center justify-center rounded-full border border-[#C89D3C]/45 bg-[#C89D3C]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#E2B33C]">
                  {currentSlide.indexLabel} / 0{HERO_SLIDES.length}
                </span>
                <span className="h-px w-6 bg-[#C89D3C]/60" />
                <div className="h-4 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={currentSlide.id}
                      initial={{ y: 16, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -16, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="font-brand block text-[10px] font-semibold tracking-[0.22em] text-[#E2B33C] uppercase sm:text-[11px]"
                    >
                      {currentSlide.kicker}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </div>

              {/* Bold Unique Headline with Interactive 3D Flipping Gold Word */}
              <h1 className="text-[32px] leading-[1.03] font-extrabold tracking-tight text-white uppercase sm:text-5xl lg:text-[58px]">
                <span className="block">DRESSED TO</span>

                {/* Clickable 3D Flip-Card Word */}
                <button
                  type="button"
                  onClick={nextSlide}
                  title="Tap to flip style"
                  style={{ perspective: '900px' }}
                  className="group relative mt-1 inline-flex items-center gap-2.5 text-left focus:outline-none"
                >
                  <span className="relative inline-block min-h-[1.12em]">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={currentSlide.flipWord}
                        initial={{ rotateX: 85, y: 18, opacity: 0 }}
                        animate={{ rotateX: 0, y: 0, opacity: 1 }}
                        exit={{ rotateX: -85, y: -18, opacity: 0 }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformOrigin: '50% 50% -18px' }}
                        className="inline-block bg-gradient-to-r from-[#F6DA86] via-[#E2B33C] to-[#C89D3C] bg-clip-text text-transparent"
                      >
                        {currentSlide.flipWord}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#C89D3C]/35 bg-white/5 text-[#E2B33C] transition duration-300 group-hover:rotate-180 group-hover:border-[#E2B33C] group-hover:bg-[#C89D3C] group-hover:text-[#08080A] sm:h-9 sm:w-9">
                    <RefreshCw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>
                </button>
              </h1>

              {/* Synchronized Morphing Subtitle */}
              <div className="mt-3.5 min-h-[42px] max-w-lg sm:min-h-[48px]">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={currentSlide.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.35 }}
                    className="text-xs leading-relaxed text-stone-300 sm:text-sm"
                  >
                    {currentSlide.subtitle}
                  </motion.p>
                </AnimatePresence>
              </div>

              {/* Interactive Action Row */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onExploreCategory(currentSlide.category)}
                  className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#C89D3C] px-5 py-2.5 text-xs font-extrabold tracking-wide text-[#08080A] uppercase shadow-lg shadow-[#C89D3C]/25 transition hover:bg-[#E2B33C] sm:px-6 sm:py-3 sm:text-sm"
                >
                  <span className="relative z-10">{currentSlide.ctaLabel}</span>
                  <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() =>
                    document
                      .getElementById('catalog-section')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/6 px-4 py-2.5 text-xs font-bold tracking-wide text-white uppercase backdrop-blur-xs transition hover:border-[#C89D3C]/60 hover:bg-white/12 sm:px-5 sm:py-3 sm:text-sm"
                >
                  View All
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={onOpenSellerInfo}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-2.5 text-xs font-semibold text-stone-300 transition hover:border-[#C89D3C]/50 hover:text-[#E2B33C] sm:px-4 sm:py-3"
                >
                  <MessageCircle className="h-4 w-4 text-[#C89D3C]" />
                  <span>Chat</span>
                </motion.button>
              </div>

              {/* Interactive Auto-Progress Slide Selector Pills */}
              <div className="mt-6 grid grid-cols-4 gap-1.5 sm:mt-7 sm:max-w-md sm:gap-2">
                {HERO_SLIDES.map((slide, idx) => {
                  const isCurrent = idx === activeIdx;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className="group text-left focus:outline-none"
                    >
                      <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
                        {isCurrent ? (
                          <motion.div
                            key={`${activeIdx}-${isPaused ? 'paused' : 'play'}`}
                            initial={{ width: '0%' }}
                            animate={{ width: isPaused ? '65%' : '100%' }}
                            transition={{
                              duration: isPaused ? 0.2 : SLIDE_DURATION_MS / 1000,
                              ease: 'linear',
                            }}
                            className="h-full rounded-full bg-[#E2B33C]"
                          />
                        ) : (
                          <div className="h-full w-0 rounded-full bg-white/40 transition-all group-hover:w-full" />
                        )}
                      </div>
                      <span
                        className={`mt-1.5 block truncate text-[10px] font-bold tracking-wider uppercase transition ${
                          isCurrent
                            ? 'text-[#E2B33C]'
                            : 'text-stone-500 group-hover:text-stone-300'
                        }`}
                      >
                        {CATEGORY_META[slide.category].label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT COLUMN (Visible on BOTH Mobile & Desktop!): Interactive 3D Fanned Card Deck */}
            <div className="relative flex flex-col items-center lg:col-span-5">
              <div className="relative mx-auto flex h-[270px] w-full max-w-[320px] items-center justify-center sm:h-[340px] sm:max-w-[380px]">
                {deckIndices.map(({ idx, position, product }) => {
                  if (!product) return null;
                  const isCenter = position === 'center';
                  const isLeft = position === 'left';

                  return (
                    <motion.div
                      key={product.id}
                      layout
                      animate={{
                        x: isCenter ? 0 : isLeft ? -72 : 72,
                        y: isCenter ? 0 : 14,
                        scale: isCenter ? 1 : 0.84,
                        rotate: isCenter ? 0 : isLeft ? -9 : 9,
                        opacity: isCenter ? 1 : 0.55,
                        zIndex: isCenter ? 20 : 10,
                      }}
                      whileHover={
                        isCenter
                          ? { y: -8, scale: 1.03 }
                          : { scale: 0.9, opacity: 0.85, y: 6 }
                      }
                      transition={{
                        type: 'spring',
                        stiffness: 260,
                        damping: 24,
                      }}
                      onClick={() => {
                        if (isCenter) {
                          onSelectProduct(product);
                        } else {
                          setActiveIdx(idx);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (isCenter) onSelectProduct(product);
                          else setActiveIdx(idx);
                        }
                      }}
                      aria-label={
                        isCenter
                          ? `Inspect ${product.name}`
                          : `Switch preview to ${product.name}`
                      }
                      className={`group absolute aspect-[3/4] w-44 cursor-pointer overflow-hidden rounded-2xl bg-[#1A1A20] shadow-2xl sm:w-56 ${
                        isCenter
                          ? 'ring-2 ring-[#C89D3C]/80 shadow-black/80'
                          : 'ring-1 ring-white/15'
                      }`}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />

                      {/* Subtle gold sheen across active front card */}
                      {isCenter && (
                        <motion.div
                          key={`sheen-${activeIdx}`}
                          initial={{ x: '-120%', opacity: 0 }}
                          animate={{ x: '160%', opacity: [0, 0.35, 0] }}
                          transition={{ duration: 0.9, delay: 0.15, ease: 'easeInOut' }}
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/35 to-transparent"
                        />
                      )}

                      {/* Image-only metadata overlay (NO price, NO size until tapped) */}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/88 via-black/40 to-transparent p-3.5">
                        <div className="flex items-end justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-[9px] font-bold tracking-[0.16em] text-[#E2B33C] uppercase">
                              {product.subCategory}
                            </p>
                            <p className="mt-0.5 truncate text-xs font-bold text-white sm:text-sm">
                              {product.name}
                            </p>
                          </div>
                          {isCenter && (
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#C89D3C] text-[#08080A] transition group-hover:scale-110">
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Tactile Prev / Next Deck Shuffler Controls */}
              <div className="mt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous look"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/6 text-stone-200 transition hover:border-[#C89D3C] hover:bg-[#C89D3C] hover:text-[#08080A]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-[10px] font-semibold tracking-[0.16em] text-stone-400 uppercase">
                  Tap card to view • Shuffle
                </span>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next look"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/6 text-stone-200 transition hover:border-[#C89D3C] hover:bg-[#C89D3C] hover:text-[#08080A]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Animated Kinetic Ticker Strip */}
      <div className="mt-5 overflow-hidden border-y border-white/10 bg-[#111116] py-2.5 sm:mt-6 sm:py-3">
        <div className="animate-panther-marquee flex items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {MARQUEE_ITEMS.map((text) => (
                <span
                  key={`${dup}-${text}`}
                  className="mx-4 inline-flex items-center gap-4 text-[10px] font-bold tracking-[0.2em] text-stone-300 uppercase sm:mx-6 sm:gap-6 sm:text-[11px]"
                >
                  <span>{text}</span>
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#C89D3C]" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Shop by Category — Proportioned Bento Grid for Phone & Desktop */}
      <div className="mx-auto mt-10 max-w-7xl px-3.5 sm:mt-16 sm:px-6">
        <SectionHeading
          title="Shop by Category"
          subtitle="Tap a department to explore available styles"
        />

        <div className="grid grid-cols-2 gap-2.5 sm:auto-rows-[220px] sm:gap-4 lg:grid-cols-4">
          {CATEGORY_ORDER.map((catId, idx) => {
            const meta = CATEGORY_META[catId];
            return (
              <motion.button
                key={catId}
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onExploreCategory(catId)}
                className={`group relative overflow-hidden rounded-2xl bg-[#18181D] text-left ring-1 ring-white/10 transition-shadow duration-300 hover:ring-[#C89D3C]/60 ${TILE_LAYOUT[catId]}`}
              >
                <img
                  src={meta.coverImage}
                  alt={meta.label}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/5" />

                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 sm:flex-col sm:items-center sm:p-6 sm:text-center">
                  <div className="min-w-0">
                    <span
                      className={`block leading-tight font-extrabold tracking-tight text-white uppercase drop-shadow ${
                        catId === 'footwear'
                          ? 'text-xl sm:text-4xl'
                          : 'text-sm sm:text-2xl'
                      }`}
                    >
                      {meta.label}
                    </span>
                    <span className="mt-0.5 block text-[10px] font-medium text-stone-300 sm:hidden">
                      {meta.subTypes.slice(0, 2).join(' · ')}
                    </span>
                  </div>

                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/90 text-[#08080A] sm:hidden">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>

                  <span className="mt-2.5 hidden items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-bold tracking-wider text-[#08080A] uppercase transition-all duration-300 group-hover:bg-[#C89D3C] group-hover:px-4 sm:inline-flex">
                    See collection
                    <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
