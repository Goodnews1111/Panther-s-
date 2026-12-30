import { motion } from 'framer-motion';
import { Heart, ArrowUpRight } from 'lucide-react';
import { Product } from '../types/product';
import { useShop } from '../context/ShopContext';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product, preferredColorIndex?: number) => void;
}

/**
 * Interactive image-only tile on dark gallery backdrop.
 * Price, sizes & colors are revealed only after clicking the image (ProductDrawer).
 */
export function ProductCard({ product, onSelect }: ProductCardProps) {
  const { isWishlisted, toggleWishlist } = useShop();
  const wishlisted = isWishlisted(product.id);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => onSelect(product)}
      className="group relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-2xl bg-[#1C1C22] ring-1 ring-white/10 shadow-lg shadow-black/35 transition-shadow duration-300 hover:ring-[#C89D3C]/70 hover:shadow-2xl hover:shadow-black/60"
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
        <span className="absolute top-3 left-3 rounded-full bg-[#08080A]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] text-[#E2B33C] uppercase ring-1 ring-[#C89D3C]/40 backdrop-blur-xs">
          {product.badge}
        </span>
      )}

      <motion.button
        whileTap={{ scale: 0.8 }}
        onClick={(e) => {
          e.stopPropagation();
          toggleWishlist(product.id);
        }}
        aria-label={wishlisted ? 'Remove from saved' : 'Save item'}
        className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-xs transition ${
          wishlisted
            ? 'bg-[#C89D3C] text-[#08080A]'
            : 'bg-black/55 text-white opacity-90 hover:bg-[#C89D3C] hover:text-[#08080A]'
        }`}
      >
        <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
      </motion.button>

      {/* Interactive slide-up bar — shows category + name ONLY (price & size hidden until clicked) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3.5 pt-12 pb-3.5 opacity-95 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-[0.15em] text-[#E2B33C] uppercase">
              {product.subCategory}
            </p>
            <p className="mt-0.5 line-clamp-1 text-xs font-bold text-white sm:text-sm">
              {product.name}
            </p>
          </div>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-xs transition duration-300 group-hover:bg-[#C89D3C] group-hover:text-[#08080A]">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </motion.article>
  );
}
