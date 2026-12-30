import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { CATEGORY_META, CATEGORY_ORDER } from '../data/products';
import { ProductCategory } from '../types/product';
import { useShop } from '../context/ShopContext';

interface ClientPortalModalProps {
  open: boolean;
  onClose: () => void;
  onRegistered: () => void;
}

export function ClientPortalModal({ open, onClose, onRegistered }: ClientPortalModalProps) {
  const { registerClient, showToast } = useShop();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<ProductCategory[]>([
    'footwear',
    'corporate',
    'casual',
    'trousers',
    'boxers',
  ]);
  const [enablePush, setEnablePush] = useState(true);

  const toggleCategory = (cat: ProductCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      showToast('Please enter your name and phone number');
      return;
    }

    let pushGranted = false;
    if (enablePush && typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        pushGranted = true;
      } else if (Notification.permission !== 'denied') {
        try {
          const perm = await Notification.requestPermission();
          pushGranted = perm === 'granted';
        } catch {
          pushGranted = false;
        }
      }
    }

    registerClient({
      fullName,
      phone,
      email,
      preferredCategories:
        selectedCategories.length > 0 ? selectedCategories : [...CATEGORY_ORDER],
      browserPushEnabled: pushGranted || enablePush,
    });

    if (window.location.search.includes(`${STORE_CONFIG.clientInviteParam}=`)) {
      const cleanUrl = window.location.origin + window.location.pathname;
      window.history.replaceState({}, '', cleanUrl);
    }

    onClose();
    onRegistered();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ y: 32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 32, opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label="Client Registration"
            className="relative z-10 flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white text-[#111111] shadow-2xl sm:rounded-3xl"
          >
            {/* Clean Obsidian + Real Panther Logo Header */}
            <div className="relative bg-[#060606] px-6 py-5 text-white">
              <button
                onClick={onClose}
                aria-label="Close registration"
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-stone-200 hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3">
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[#060606] ring-1 ring-[#C89D3C]/45">
                  <img
                    src={STORE_CONFIG.logoPath}
                    alt={STORE_CONFIG.brandName}
                    className="h-full w-full scale-[1.2] object-cover object-top"
                  />
                </div>
                <div>
                  <h2 className="font-brand text-lg font-bold tracking-[0.1em] text-white">
                    {STORE_CONFIG.brandName} Client List
                  </h2>
                  <p className="text-[11px] text-stone-400">
                    Get notified first when new wears or footwear drop
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-6">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-stone-400 focus:border-[#0A0A0A] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                  WhatsApp / Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234 801 234 5678"
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-stone-400 focus:border-[#0A0A0A] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-stone-400 focus:border-[#0A0A0A] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-stone-700">
                  Notify me when new items drop in:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORY_ORDER.map((cat) => {
                    const selected = selectedCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleCategory(cat)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                          selected
                            ? 'bg-[#0A0A0A] text-[#E2B33C]'
                            : 'border border-stone-200 bg-[#F6F5F2] text-stone-600 hover:border-stone-400'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" />}
                        {CATEGORY_META[cat].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-stone-200 bg-[#F6F5F2] p-3">
                <input
                  type="checkbox"
                  checked={enablePush}
                  onChange={(e) => setEnablePush(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-[#0A0A0A]"
                />
                <span className="text-xs leading-relaxed text-stone-600">
                  Enable browser drop alerts when new products are added.
                </span>
              </label>

              <button
                type="submit"
                className="w-full rounded-full bg-[#0A0A0A] py-3 text-sm font-bold text-white transition hover:bg-[#C89D3C] hover:text-[#0A0A0A]"
              >
                Register as Client
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
