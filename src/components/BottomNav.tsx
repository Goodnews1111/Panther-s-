import { Home, Search, Heart, ShoppingBag, Bell, MessageCircle } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { CategoryFilter } from '../types/product';

interface BottomNavProps {
  activeCategory: CategoryFilter;
  onGoHome: () => void;
  onOpenExplore: () => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
  onOpenSellerInfo: () => void;
  onOpenNotifications: () => void;
}

export function BottomNav({
  activeCategory,
  onGoHome,
  onOpenExplore,
  onOpenWishlist,
  onOpenCart,
  onOpenSellerInfo,
  onOpenNotifications,
}: BottomNavProps) {
  const { cartCount, wishlist, activeClient, unreadNotificationsCount } = useShop();

  return (
    <nav
      aria-label="Mobile navigation"
      className="pb-safe fixed right-0 bottom-0 left-0 z-40 border-t border-white/10 bg-[#0A0A0E]/95 px-2 pt-2 backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-center">
        <button
          onClick={onGoHome}
          className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-semibold transition ${
            activeCategory === 'all' ? 'text-[#E2B33C]' : 'text-stone-400'
          }`}
        >
          <Home className="h-[18px] w-[18px]" />
          <span>Home</span>
        </button>

        <button
          onClick={onOpenExplore}
          className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-semibold transition ${
            activeCategory !== 'all' ? 'text-[#E2B33C]' : 'text-stone-400'
          }`}
        >
          <Search className="h-[18px] w-[18px]" />
          <span>Catalog</span>
        </button>

        {activeClient ? (
          <button
            onClick={onOpenNotifications}
            className="relative flex flex-col items-center gap-0.5 py-1 text-[10px] font-semibold text-[#E2B33C]"
          >
            <div className="relative">
              <Bell className="h-[18px] w-[18px]" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1.5 h-2 w-2 rounded-full bg-[#E2B33C]" />
              )}
            </div>
            <span>Alerts</span>
          </button>
        ) : (
          <button
            onClick={onOpenWishlist}
            className="relative flex flex-col items-center gap-0.5 py-1 text-[10px] font-semibold text-stone-400"
          >
            <div className="relative">
              <Heart className="h-[18px] w-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-2 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#C89D3C] px-1 text-[8px] font-extrabold text-[#08080A]">
                  {wishlist.length}
                </span>
              )}
            </div>
            <span>Saved</span>
          </button>
        )}

        <button
          onClick={onOpenCart}
          className="relative flex flex-col items-center gap-0.5 py-1 text-[10px] font-semibold text-stone-400"
        >
          <div className="relative">
            <ShoppingBag className="h-[18px] w-[18px]" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#C89D3C] px-1 text-[8px] font-extrabold text-[#08080A]">
                {cartCount}
              </span>
            )}
          </div>
          <span>Bag</span>
        </button>

        <button
          onClick={onOpenSellerInfo}
          className="flex flex-col items-center gap-0.5 py-1 text-[10px] font-semibold text-stone-400"
        >
          <MessageCircle className="h-[18px] w-[18px]" />
          <span>Contact</span>
        </button>
      </div>
    </nav>
  );
}
