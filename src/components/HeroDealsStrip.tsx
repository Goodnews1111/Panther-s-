import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, MessageCircle, ArrowUpRight } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { CATEGORY_META, CATEGORY_ORDER } from '../data/products';
import { Product, ProductCategory } from '../types/product';
import { SectionHeading } from './SectionHeading';

interface HeroDealsStripProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onExploreCategory: (category: ProductCategory, subType?: string) => void;
  onOpenSellerInfo: () => void;
}

const TILE_LAYOUT: Record<ProductCategory, string> = {
  footwear: 'col-span-2 aspect-[16/10] sm:aspect-auto sm:row-span-2 lg:col-span-2 lg:row-span-2',
  corporate: 'col-span-1 aspect-[4/5] sm:aspect-auto lg:col-span-2 lg:row-span-1',
  casual: 'col-span-1 aspect-[4/5] sm:aspect-auto',
  trousers: 'col-span-1 aspect-[4/5] sm:aspect-auto',
  boxers: 'col-span-1 aspect-[4/5] sm:aspect-auto',
};

const MARQUEE_ITEMS = [
  'PANTHER FASHION & APPAREL',
  'FOOTWEAR',
  'CORPORATE WEARS',
  'CASUAL FITS',
  'TAILORED TROUSERS',
  'PREMIUM BOXERS',
  'TAP ANY PHOTO TO VIEW DETAILS',
];

export function HeroDealsStrip({
  products,
  onSelectProduct,
  onExploreCategory,
  onOpenSellerInfo,
}: HeroDealsStripProps) {
  const highlightedItems = products.filter((p) => p.featured).slice(0, 4);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 40 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y });
  };

  return (
    <section className="relative">
      {/* Interactive Hero Band — Visual & Balanced on BOTH Mobile & Desktop */}
      <div className="mx-auto max-w-7xl px-3.5 pt-3.5 sm:px-6 sm:pt-6">
        <div
          onMouseMove={handleMouseMove}
          className="bg-panther-grain relative overflow-hidden rounded-2xl border border-white/10 bg-[#101015] p-5 text-white shadow-2xl sm:rounded-3xl sm:p-9 lg:p-11"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{
              background: `radial-gradient(520px circle at ${spotlight.x}% ${spotlight.y}%, rgba(200, 157, 60, 0.16), transparent 65%)`,
            }}
          />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl"
            >
              <div className="mb-2.5 flex items-center gap-2">
                <span className="h-px w-6 bg-[#C89D3C] sm:w-8" />
                <span className="font-brand text-[10px] font-semibold tracking-[0.2em] text-[#E2B33C] uppercase sm:text-[11px]">
                  {STORE_CONFIG.hero.label}
                </span>
              </div>

              <h1 className="text-[26px] leading-[1.08] font-extrabold tracking-tight text-white uppercase sm:text-4xl lg:text-5xl">
                {STORE_CONFIG.hero.title}
              </h1>
              <p className="mt-2.5 max-w-lg text-xs leading-relaxed text-stone-300 sm:mt-3.5 sm:text-sm">
                {STORE_CONFIG.hero.subtitle}
              </p>

              {/* Clean 2-col Mobile CTA Grid -> Flexible Row on Desktop */}
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onExploreCategory('footwear')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#C89D3C] px-4 py-2.5 text-[11px] font-extrabold tracking-wide text-[#08080A] uppercase shadow-lg shadow-[#C89D3C]/20 transition hover:bg-[#E2B33C] sm:px-6 sm:py-3 sm:text-sm"
                >
                  <span>Footwear</span>
                  <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onExploreCategory('corporate')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-4 py-2.5 text-[11px] font-bold tracking-wide text-white uppercase transition hover:border-[#C89D3C]/60 hover:bg-white/14 sm:px-5 sm:py-3 sm:text-sm"
                >
                  Corporate
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={onOpenSellerInfo}
                  className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-[11px] font-semibold text-stone-300 transition hover:border-[#C89D3C]/50 hover:text-[#E2B33C] sm:col-span-1 sm:py-3 sm:text-xs"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#C89D3C]" />
                  Message Seller Directly
                </motion.button>
              </div>
            </motion.div>

            {/* Mobile Swipeable Featured Photo Preview Strip (shows product imagery right in the hero!) */}
            <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-5 pt-1 lg:hidden">
              {highlightedItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onSelectProduct(item)}
                  aria-label={`View ${item.name}`}
                  className="group relative aspect-[3/4] w-28 shrink-0 snap-start overflow-hidden rounded-xl bg-[#1A1A20] ring-1 ring-white/15 active:scale-95"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent p-2 text-left">
                    <p className="truncate text-[9px] font-bold tracking-wider text-[#E2B33C] uppercase">
                      {item.subCategory}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Desktop Staggered Interactive Showcase */}
            <div className="hidden items-end gap-3 lg:flex">
              {highlightedItems.slice(0, 3).map((item, idx) => (
                <motion.button
                  key={item.id}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: idx === 1 ? -12 : 0 }}
                  whileHover={{ y: idx === 1 ? -22 : -10, scale: 1.04 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.12 * idx,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onClick={() => onSelectProduct(item)}
                  aria-label={`View ${item.name}`}
                  className="group relative aspect-[3/4] w-36 overflow-hidden rounded-2xl bg-[#1A1A1F] ring-1 ring-white/15 shadow-xl transition-shadow hover:ring-[#E2B33C]/70"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <span className="absolute right-2.5 bottom-2.5 flex h-7 w-7 translate-y-2 items-center justify-center rounded-full bg-[#C89D3C] text-[#08080A] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </motion.button>
              ))}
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

                {/* Mobile: sleek left-aligned overlay with arrow; Desktop: dramatic centered streetwear callout */}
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

                  {/* Mobile compact circle arrow */}
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/90 text-[#08080A] sm:hidden">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>

                  {/* Desktop full pill CTA */}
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
