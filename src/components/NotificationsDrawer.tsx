import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Check, ArrowUpRight, LogOut, Bell } from 'lucide-react';
import { CATEGORY_META, CATEGORY_ORDER } from '../data/products';
import { Product, ProductCategory } from '../types/product';
import { useShop } from '../context/ShopContext';
import { formatPrice } from '../utils/format';

interface NotificationsDrawerProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function NotificationsDrawer({
  open,
  onClose,
  onSelectProduct,
}: NotificationsDrawerProps) {
  const {
    activeClient,
    products,
    clientNotifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
    updateClientPreferences,
    signOutClient,
  } = useShop();

  const [tab, setTab] = useState<'drops' | 'settings'>('drops');

  if (!activeClient) return null;

  const togglePref = (cat: ProductCategory) => {
    const exists = activeClient.preferredCategories.includes(cat);
    const next = exists
      ? activeClient.preferredCategories.filter((c) => c !== cat)
      : [...activeClient.preferredCategories, cat];
    updateClientPreferences(
      next.length > 0 ? next : [cat],
      activeClient.browserPushEnabled
    );
  };

  const handleOpenDrop = (notificationId: string, productId: string) => {
    markNotificationRead(notificationId);
    const found = products.find((p) => p.id === productId);
    if (found) {
      onClose();
      onSelectProduct(found);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 340 }}
            aria-label="New Product Alerts"
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-white text-[#111111] shadow-2xl"
          >
            <div className="bg-[#060606] px-5 py-4 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-[#E2B33C]" />
                  <div>
                    <h2 className="text-base font-bold">{activeClient.fullName}</h2>
                    <p className="text-[11px] text-stone-400">Registered Client • Drop Alerts</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  aria-label="Close alerts"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-stone-200 hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-1.5 rounded-xl bg-white/8 p-1">
                <button
                  onClick={() => setTab('drops')}
                  className={`rounded-lg py-1.5 text-xs font-bold transition ${
                    tab === 'drops' ? 'bg-white text-[#0A0A0A]' : 'text-stone-300 hover:text-white'
                  }`}
                >
                  New Drops ({unreadNotificationsCount})
                </button>
                <button
                  onClick={() => setTab('settings')}
                  className={`rounded-lg py-1.5 text-xs font-bold transition ${
                    tab === 'settings'
                      ? 'bg-white text-[#0A0A0A]'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  Preferences
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {tab === 'drops' ? (
                <>
                  {unreadNotificationsCount > 0 && (
                    <div className="mb-3 flex justify-end">
                      <button
                        onClick={markAllNotificationsRead}
                        className="text-xs font-semibold text-stone-500 hover:text-[#111111]"
                      >
                        Mark all read
                      </button>
                    </div>
                  )}

                  {clientNotifications.length === 0 ? (
                    <div className="py-16 text-center">
                      <p className="text-sm font-bold text-[#111111]">No new drops yet</p>
                      <p className="mt-1 text-xs text-stone-500">
                        You'll be alerted here whenever fresh stock lands.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {clientNotifications.map((note) => {
                        const isUnread = !note.readByClientIds.includes(activeClient.id);
                        return (
                          <button
                            key={note.id}
                            onClick={() => handleOpenDrop(note.id, note.productId)}
                            className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition ${
                              isUnread
                                ? 'border-[#C89D3C]/50 bg-[#FBF4E4]/45 hover:border-[#C89D3C]'
                                : 'border-stone-200 bg-white hover:border-stone-300'
                            }`}
                          >
                            <img
                              src={note.productImage}
                              alt={note.productName}
                              className="h-16 w-16 shrink-0 rounded-xl bg-[#F4F3EF] object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="rounded-full bg-[#0A0A0A] px-2 py-0.5 text-[9px] font-bold tracking-wider text-[#E2B33C] uppercase">
                                  {note.subCategory}
                                </span>
                                {isUnread && (
                                  <span className="h-2 w-2 rounded-full bg-[#C89D3C]" />
                                )}
                              </div>
                              <p className="mt-1 truncate text-xs font-bold text-[#111111]">
                                {note.productName}
                              </p>
                              <p className="mt-0.5 line-clamp-2 text-[11px] text-stone-600">
                                {note.message}
                              </p>
                              <div className="mt-1.5 flex items-center justify-between">
                                <span className="text-xs font-extrabold text-[#111111]">
                                  {formatPrice(note.price)}
                                </span>
                                <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#8D6C22]">
                                  View Drop
                                  <ArrowUpRight className="h-3 w-3" />
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-stone-200 bg-[#F6F5F2] p-4 text-xs">
                    <p className="font-bold text-[#111111]">Your Details</p>
                    <p className="mt-1 text-stone-600">Phone: {activeClient.phone}</p>
                    {activeClient.email && (
                      <p className="text-stone-600">Email: {activeClient.email}</p>
                    )}
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-bold text-stone-700">
                      Alert Categories (Tap to toggle)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORY_ORDER.map((cat) => {
                        const active = activeClient.preferredCategories.includes(cat);
                        return (
                          <button
                            key={cat}
                            onClick={() => togglePref(cat)}
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                              active
                                ? 'bg-[#0A0A0A] text-[#E2B33C]'
                                : 'border border-stone-200 bg-white text-stone-600'
                            }`}
                          >
                            {active && <Check className="h-3 w-3" />}
                            {CATEGORY_META[cat].label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      signOutClient();
                      onClose();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-stone-300 py-2.5 text-xs font-bold text-stone-700 transition hover:bg-stone-100"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Switch Back to Visitor View
                  </button>
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
