import { motion } from 'framer-motion';
import { Heart, ArrowUpRight } from 'lucide-react';
import { Product } from '../types/product';
import { useShop } from '../context/ShopContext';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product, preferredColorIndex?: number) => void;
  onRequireAuth: () => void;
}

/**
 * Interactive image-only tile on dark gallery backdrop.
 * Price, sizes & colors are revealed only after clicking the image (ProductDrawer).
 */
export function ProductCard({ product, onSelect, onRequireAuth }: ProductCardProps) {
  const { isWishlisted, toggleWishlist } = useShop();
  const wishlisted = isWishlisted(product.id);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => onSelect(product)}
      className="group relative aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-2xl bg-[#1C1C22] ring-1 ring-white/10 shadow-lg shadow-black/35 transition-shadow duration-300 hover:ring-[#C89D3C]/70 sm:aspect-[3/4]"
    >
      <img
        src={product.image}
        alt={product.name}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
      />

      {/* Subtle gold sheen sweep on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full"
      />

      {product.badge && (
        <span className="absolute top-2 left-2 rounded-full bg-[#08080A]/90 px-2 py-0.5 text-[9px] font-bold tracking-[0.12em] text-[#E2B33C] uppercase ring-1 ring-[#C89D3C]/40 backdrop-blur-xs sm:top-3 sm:left-3 sm:px-2.5 sm:py-1 sm:text-[10px]">
          {product.badge}
        </span>
      )}

      <motion.button
        whileTap={{ scale: 0.8 }}
        onClick={(e) => {
          e.stopPropagation();
          const saved = toggleWishlist(product.id);
          if (!saved) onRequireAuth();
        }}
        aria-label={wishlisted ? 'Remove from saved' : 'Save item'}
        className={`absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-xs transition sm:top-3 sm:right-3 sm:h-8 sm:w-8 ${
          wishlisted
            ? 'bg-[#C89D3C] text-[#08080A]'
            : 'bg-black/55 text-white hover:bg-[#C89D3C] hover:text-[#08080A]'
        }`}
      >
        <Heart className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${wishlisted ? 'fill-current' : ''}`} />
      </motion.button>

      {/* Compact mobile overlay — shows category + name ONLY (price & size hidden until clicked) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/88 via-black/45 to-transparent px-2.5 pt-8 pb-2.5 transition-all duration-300 sm:translate-y-2 sm:px-3.5 sm:pt-12 sm:pb-3.5 sm:group-hover:translate-y-0">
        <div className="flex items-end justify-between gap-1.5 sm:gap-2">
          <div className="min-w-0">
            <p className="truncate text-[9px] font-bold tracking-[0.12em] text-[#E2B33C] uppercase sm:text-[10px] sm:tracking-[0.15em]">
              {product.subCategory}
            </p>
            <p className="mt-0.5 line-clamp-1 text-[11px] font-bold text-white sm:text-sm">
              {product.name}
            </p>
          </div>
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-xs transition duration-300 group-hover:bg-[#C89D3C] group-hover:text-[#08080A] sm:h-7 sm:w-7">
            <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          </span>
        </div>
      </div>
    </motion.article>
  );
}
