import { AnimatePresence, motion } from 'framer-motion';
import { X, MessageCircle, Instagram, Phone, Share2 } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { useShop } from '../context/ShopContext';
import { buildDirectWhatsAppChatUrl } from '../utils/format';

interface SellerInfoModalProps {
  open: boolean;
  onClose: () => void;
}

export function SellerInfoModal({ open, onClose }: SellerInfoModalProps) {
  const { showToast } = useShop();

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
      showToast('Store link copied');
    } catch {
      showToast('Copy the URL from your browser address bar');
    }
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
            className="relative z-10 w-full max-w-md overflow-hidden rounded-t-3xl bg-white p-6 text-[#111111] shadow-2xl sm:rounded-3xl"
          >
            <button
              onClick={onClose}
              aria-label="Close contact info"
              className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3.5">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-[#060606] ring-1 ring-[#C89D3C]/45 shadow-sm">
                <img
                  src={STORE_CONFIG.logoPath}
                  alt={STORE_CONFIG.brandName}
                  className="h-full w-full scale-[1.2] object-cover object-top"
                />
              </div>
              <div>
                <h2 className="font-brand text-xl font-bold tracking-[0.14em] text-[#111111]">
                  {STORE_CONFIG.brandName}
                </h2>
                <p className="text-[11px] font-medium tracking-[0.12em] text-stone-500 uppercase">
                  {STORE_CONFIG.brandSubtitle}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-stone-600 sm:text-sm">
              {STORE_CONFIG.tagline}
            </p>

            <div className="mt-4 space-y-2 rounded-2xl bg-[#F6F5F2] p-3.5 text-xs text-stone-700">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-stone-500" />
                <span>{STORE_CONFIG.phoneDisplay}</span>
              </div>
              <div className="flex items-center gap-2">
                <Instagram className="h-4 w-4 text-stone-500" />
                <span>{STORE_CONFIG.instagramHandle}</span>
              </div>
              <p className="pt-1 text-stone-500">{STORE_CONFIG.deliveryNote}</p>
            </div>

            <div className="mt-5 space-y-2.5">
              <a
                href={buildDirectWhatsAppChatUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0A0A0A] py-3 text-sm font-bold text-white transition hover:bg-[#C89D3C] hover:text-[#0A0A0A]"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>

              <button
                onClick={handleCopyLink}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-stone-200 bg-white py-2.5 text-xs font-bold text-[#111111] hover:border-[#0A0A0A]"
              >
                <Share2 className="h-4 w-4" />
                Share Store Link
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
