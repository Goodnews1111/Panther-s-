import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Trash2,
  Minus,
  Plus,
  MessageCircle,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import {
  buildOrderSummaryText,
  buildWhatsAppOrderUrl,
  formatPrice,
} from '../utils/format';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartSavings,
    activeClient,
    updateQuantity,
    removeFromCart,
    clearCart,
    showToast,
  } = useShop();

  const [customerName, setCustomerName] = useState(activeClient?.fullName ?? '');
  const [deliveryNote, setDeliveryNote] = useState('');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [showMessagePreview, setShowMessagePreview] = useState(false);

  const effectiveName = customerName || activeClient?.fullName || '';

  const handleCopySummary = async () => {
    const text = buildOrderSummaryText(cart, effectiveName, deliveryNote);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      showToast('Order list copied');
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      showToast('Could not copy automatically');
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
            className="fixed inset-0 bg-black/45"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.25 }}
            aria-label="Shopping Bag"
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-white text-[#111111] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-5">
              <h2 className="font-editorial text-2xl font-medium text-[#141414]">
                Bag ({cartCount})
              </h2>
              <div className="flex items-center gap-3">
                {cart.length > 0 && (
                  <button
                    onClick={clearCart}
                    className="text-xs font-medium text-neutral-400 transition hover:text-[#141414]"
                  >
                    Clear
                  </button>
                )}
                <button
                  onClick={onClose}
                  aria-label="Close bag"
                  className="p-1 text-neutral-400 hover:text-[#141414]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <p className="text-sm font-medium text-[#141414]">Your bag is empty</p>
                  <p className="mt-1 max-w-xs text-xs text-neutral-500">
                    Select any item from the collection to pick your size and add it here.
                  </p>
                  <button
                    onClick={onClose}
                    className="mt-5 bg-[#141414] px-6 py-2.5 text-xs font-semibold tracking-[0.12em] text-white uppercase hover:bg-[#2A2A2A]"
                  >
                    Continue Browsing
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-neutral-200">
                  {cart.map((item) => (
                    <div key={item.key} className="flex gap-4 py-4 first:pt-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-24 w-20 shrink-0 bg-[#F4F3EF] object-cover"
                      />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="line-clamp-1 text-sm font-medium text-[#141414]">
                            {item.name}
                          </h4>
                          <button
                            onClick={() => removeFromCart(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="text-neutral-400 hover:text-[#141414]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="mt-1 text-xs text-neutral-500">
                          {item.size} • {item.color.name}
                        </p>

                        <div className="mt-auto flex items-center justify-between pt-3">
                          <span className="text-sm font-semibold text-[#141414]">
                            {formatPrice(item.price * item.quantity)}
                          </span>

                          <div className="flex items-center gap-3 border border-neutral-200 px-2 py-1">
                            <button
                              onClick={() => updateQuantity(item.key, -1)}
                              aria-label="Decrease quantity"
                              className="text-neutral-500 hover:text-[#141414]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-4 text-center text-xs font-medium">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.key, 1)}
                              aria-label="Increase quantity"
                              className="text-neutral-500 hover:text-[#141414]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="space-y-3 pt-5">
                    <p className="text-[11px] font-semibold tracking-[0.12em] text-neutral-500 uppercase">
                      Delivery Note (Optional)
                    </p>
                    <input
                      type="text"
                      value={effectiveName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your name"
                      className="w-full border border-neutral-300 bg-white px-3 py-2 text-xs text-[#141414] placeholder:text-neutral-400 focus:border-[#141414] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={deliveryNote}
                      onChange={(e) => setDeliveryNote(e.target.value)}
                      placeholder="Location or delivery instruction"
                      className="w-full border border-neutral-300 bg-white px-3 py-2 text-xs text-[#141414] placeholder:text-neutral-400 focus:border-[#141414] focus:outline-none"
                    />

                    <button
                      onClick={() => setShowMessagePreview((v) => !v)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-neutral-500 hover:text-[#141414]"
                    >
                      {showMessagePreview ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                      Preview WhatsApp message
                    </button>
                    {showMessagePreview && (
                      <pre className="max-h-36 overflow-auto border border-neutral-200 bg-[#F9F9F7] p-3 font-sans text-[11px] whitespace-pre-wrap text-neutral-600">
                        {buildOrderSummaryText(cart, effectiveName, deliveryNote)}
                      </pre>
                    )}
                  </div>
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-neutral-200 bg-white px-6 py-5">
                <div className="mb-4 space-y-1">
                  {cartSavings > 0 && (
                    <div className="flex items-center justify-between text-xs text-neutral-500">
                      <span>Discount</span>
                      <span>−{formatPrice(cartSavings)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wider text-neutral-500 uppercase">
                      Total
                    </span>
                    <span className="text-lg font-semibold text-[#141414]">
                      {formatPrice(cartSubtotal)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <a
                    href={buildWhatsAppOrderUrl(cart, effectiveName, deliveryNote)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0A0A0A] px-5 py-3 text-xs font-bold tracking-[0.1em] text-white uppercase transition hover:bg-[#C89D3C] hover:text-[#0A0A0A]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Order via WhatsApp
                  </a>

                  <button
                    onClick={handleCopySummary}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-xs font-semibold text-[#141414] transition hover:border-[#141414]"
                  >
                    {copiedSummary ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied Order List
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Order Summary
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
