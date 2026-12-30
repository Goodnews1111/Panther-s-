import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { CategoryFilter, Product, ProductCategory, SortOption } from '../types/product';
import { CATEGORY_META, CATEGORY_ORDER } from '../data/products';

interface CategoryBarProps {
  activeCategory: CategoryFilter;
  onSelectCategory: (cat: CategoryFilter) => void;
  activeSubType: string | null;
  onSelectSubType: (subType: string | null) => void;
  availableSubTypes: string[];
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  products: Product[];
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'newest', label: 'Newest' },
  { id: 'price-asc', label: 'Price: Low → High' },
  { id: 'price-desc', label: 'Price: High → Low' },
];

export function CategoryBar({
  activeCategory,
  onSelectCategory,
  activeSubType,
  onSelectSubType,
  availableSubTypes,
  sortBy,
  onSortChange,
  hasActiveFilters,
  onResetFilters,
}: CategoryBarProps) {
  const isDepartment = activeCategory !== 'all' && activeCategory !== 'featured';
  const subTypeList = isDepartment
    ? Array.from(
        new Set([
          ...CATEGORY_META[activeCategory as ProductCategory].subTypes,
          ...availableSubTypes,
        ])
      )
    : [];

  const tabs: { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    ...CATEGORY_ORDER.map((c) => ({ id: c as CategoryFilter, label: CATEGORY_META[c].label })),
  ];

  return (
    <div
      id="catalog-section"
      className="sticky top-[58px] z-30 mt-10 border-y border-white/10 bg-[#0D0D11]/92 backdrop-blur-xl sm:top-[64px] sm:mt-16"
    >
      <div className="mx-auto max-w-7xl px-3.5 py-2.5 sm:px-6 sm:py-3">
        <div className="flex items-center justify-between gap-2.5">
          {/* Smooth Scrollable Department Tabs */}
          <div className="no-scrollbar -mx-3.5 flex flex-1 items-center gap-1 overflow-x-auto px-3.5 sm:mx-0 sm:gap-1.5 sm:px-0">
            {tabs.map(({ id, label }) => {
              const isActive = activeCategory === id;
              return (
                <button
                  key={id}
                  onClick={() => onSelectCategory(id)}
                  className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-bold tracking-wider uppercase transition sm:px-4 sm:py-2 sm:text-xs ${
                    isActive ? 'text-[#08080A]' : 'text-stone-400 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeCategoryPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#C89D3C]"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {hasActiveFilters && (
              <button
                onClick={onResetFilters}
                aria-label="Reset filters"
                className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1.5 text-[10px] font-semibold text-stone-300 transition hover:border-[#C89D3C] hover:text-[#E2B33C] sm:px-3 sm:text-[11px]"
              >
                <RotateCcw className="h-3 w-3" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              aria-label="Sort products"
              className="hidden rounded-full border border-white/15 bg-[#16161C] px-3.5 py-1.5 text-xs font-semibold text-stone-200 focus:border-[#C89D3C] focus:outline-none sm:block"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id} className="bg-[#141418] text-white">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sub-Type Pills inside active department */}
        {subTypeList.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="no-scrollbar -mx-3.5 mt-2 flex items-center gap-1.5 overflow-x-auto px-3.5 sm:mx-0 sm:px-0"
          >
            <button
              onClick={() => onSelectSubType(null)}
              className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                activeSubType === null
                  ? 'bg-white text-[#08080A]'
                  : 'border border-white/15 bg-white/5 text-stone-300 hover:border-white/35 hover:text-white'
              }`}
            >
              All {CATEGORY_META[activeCategory as ProductCategory].label}
            </button>
            {subTypeList.map((sub) => (
              <button
                key={sub}
                onClick={() => onSelectSubType(activeSubType === sub ? null : sub)}
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                  activeSubType === sub
                    ? 'bg-white text-[#08080A]'
                    : 'border border-white/15 bg-white/5 text-stone-300 hover:border-white/35 hover:text-white'
                }`}
              >
                {sub}
              </button>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
