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
  footwear: 'col-span-2 row-span-2 lg:col-span-2 lg:row-span-2',
  corporate: 'col-span-1 row-span-1 lg:col-span-2 lg:row-span-1',
  casual: 'col-span-1 row-span-1',
  trousers: 'col-span-1 row-span-1',
  boxers: 'col-span-1 row-span-1',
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
  const highlightedItems = products.filter((p) => p.featured).slice(0, 3);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 40 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y });
  };

  return (
    <section className="relative">
      {/* Interactive Hero Band with Mouse-Tracking Warm Gold Sheen */}
      <div className="mx-auto max-w-7xl px-3 pt-4 sm:px-6 sm:pt-6">
        <div
          onMouseMove={handleMouseMove}
          className="bg-panther-grain relative overflow-hidden rounded-3xl border border-white/10 bg-[#101014] p-6 text-white shadow-2xl sm:p-9 lg:p-11"
        >
          {/* Interactive cursor-following spotlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{
              background: `radial-gradient(520px circle at ${spotlight.x}% ${spotlight.y}%, rgba(200, 157, 60, 0.16), transparent 65%)`,
            }}
          />

          <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl"
            >
              <div className="mb-3.5 flex items-center gap-2.5">
                <span className="h-px w-8 bg-[#C89D3C]" />
                <span className="font-brand text-[11px] font-semibold tracking-[0.22em] text-[#E2B33C] uppercase">
                  {STORE_CONFIG.hero.label}
                </span>
              </div>

              <h1 className="text-3xl leading-[1.04] font-extrabold tracking-tight text-white uppercase sm:text-5xl">
                {STORE_CONFIG.hero.title}
              </h1>
              <p className="mt-3.5 max-w-lg text-xs leading-relaxed text-stone-300 sm:text-sm">
                {STORE_CONFIG.hero.subtitle}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onExploreCategory('footwear')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#C89D3C] px-6 py-3 text-xs font-extrabold tracking-wide text-[#08080A] uppercase shadow-lg shadow-[#C89D3C]/20 transition hover:bg-[#E2B33C] sm:text-sm"
                >
                  Explore Footwear
                  <ArrowRight className="h-4 w-4" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onExploreCategory('corporate')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/6 px-5 py-3 text-xs font-bold tracking-wide text-white uppercase backdrop-blur-xs transition hover:border-[#C89D3C]/60 hover:bg-white/12 sm:text-sm"
                >
                  Corporate Wears
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={onOpenSellerInfo}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-4 py-3 text-xs font-semibold text-stone-300 transition hover:border-[#C89D3C]/50 hover:text-[#E2B33C]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat
                </motion.button>
              </div>
            </motion.div>

            {/* Interactive Staggered Image Showcase (Zero prices/sizes until clicked) */}
            <div className="hidden items-end gap-3 lg:flex">
              {highlightedItems.map((item, idx) => (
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
      <div className="mt-6 overflow-hidden border-y border-white/10 bg-[#111115] py-3">
        <div className="animate-panther-marquee flex items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {MARQUEE_ITEMS.map((text) => (
                <span
                  key={`${dup}-${text}`}
                  className="mx-6 inline-flex items-center gap-6 text-[11px] font-bold tracking-[0.22em] text-stone-300 uppercase"
                >
                  <span>{text}</span>
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#C89D3C]" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Scroll-Triggered Bento Category Gallery */}
      <div className="mx-auto mt-12 max-w-7xl px-3 sm:mt-16 sm:px-6">
        <SectionHeading
          title="Shop by Category"
          subtitle="Select a department to explore available styles"
        />

        <div className="grid auto-rows-[175px] grid-cols-2 gap-3 sm:auto-rows-[230px] sm:gap-4 lg:grid-cols-4">
          {CATEGORY_ORDER.map((catId, idx) => {
            const meta = CATEGORY_META[catId];
            return (
              <motion.button
                key={catId}
                initial={{ opacity: 0, y: 26, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onExploreCategory(catId)}
                className={`group relative overflow-hidden rounded-2xl bg-[#18181D] text-left ring-1 ring-white/10 transition-shadow duration-300 hover:ring-[#C89D3C]/60 hover:shadow-2xl hover:shadow-black/60 ${TILE_LAYOUT[catId]}`}
              >
                <img
                  src={meta.coverImage}
                  alt={meta.label}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10 transition-opacity duration-300 group-hover:from-black/90" />

                <div className="absolute inset-x-0 bottom-0 flex flex-col items-center p-4 text-center sm:p-6">
                  <span
                    className={`font-extrabold tracking-tight text-white uppercase drop-shadow ${
                      catId === 'footwear' ? 'text-2xl sm:text-4xl' : 'text-base sm:text-2xl'
                    }`}
                  >
                    {meta.label}
                  </span>
                  <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-[10px] font-bold tracking-wider text-[#08080A] uppercase transition-all duration-300 group-hover:bg-[#C89D3C] group-hover:px-4 sm:text-xs">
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
