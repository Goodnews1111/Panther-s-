import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Upload,
  Plus,
  Trash2,
  Copy,
  Check,
  Users,
  BellRing,
  Link2,
  MessageCircle,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { Product, ProductCategory } from '../types/product';
import { useShop } from '../context/ShopContext';
import { CATEGORY_META, CATEGORY_ORDER } from '../data/products';
import { CustomSelect, SelectOption } from './CustomSelect';

interface SellerStudioModalProps {
  open: boolean;
  onClose: () => void;
}

const DEFAULT_SIZES: Record<ProductCategory, string[]> = {
  footwear: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
  corporate: ['S', 'M', 'L', 'XL', 'XXL'],
  casual: ['S', 'M', 'L', 'XL', 'XXL'],
  trousers: ['28', '30', '32', '34', '36', '38'],
  boxers: ['S', 'M', 'L', 'XL', 'XXL'],
};

const DEPARTMENT_OPTIONS: SelectOption<ProductCategory>[] = CATEGORY_ORDER.map((cat) => ({
  value: cat,
  label: CATEGORY_META[cat].label,
}));

type BadgeChoice = 'NEW DROP' | 'SIGNATURE' | 'PACK DEAL' | 'BESTSELLER' | 'LIMITED' | 'NONE';

const BADGE_OPTIONS: SelectOption<BadgeChoice>[] = [
  { value: 'NEW DROP', label: 'NEW DROP' },
  { value: 'SIGNATURE', label: 'SIGNATURE' },
  { value: 'PACK DEAL', label: 'PACK DEAL' },
  { value: 'BESTSELLER', label: 'BESTSELLER' },
  { value: 'LIMITED', label: 'LIMITED' },
  { value: 'NONE', label: 'No Badge' },
];

const SELLER_AUTH_KEY = 'panther_seller_unlocked_v1';

export function SellerStudioModal({ open, onClose }: SellerStudioModalProps) {
  const {
    products,
    clients,
    customProductIds,
    addCustomProduct,
    deleteCustomProduct,
    resetCustomProducts,
    showToast,
  } = useShop();

  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SELLER_AUTH_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState(false);

  const [tab, setTab] = useState<'publish' | 'clients'>('publish');

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('footwear');
  const [subCategory, setSubCategory] = useState(CATEGORY_META.footwear.subTypes[0]);
  const [price, setPrice] = useState('55');
  const [originalPrice, setOriginalPrice] = useState('70');
  const [colorName, setColorName] = useState('Obsidian Black');
  const [colorHex, setColorHex] = useState('#14161A');
  const [badgeChoice, setBadgeChoice] = useState<BadgeChoice>('NEW DROP');
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [notifyClients, setNotifyClients] = useState(true);
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const customItems = products.filter((p) => customProductIds.includes(p.id));

  const privateInviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?${STORE_CONFIG.clientInviteParam}=${STORE_CONFIG.clientInviteValue}`
      : `?${STORE_CONFIG.clientInviteParam}=${STORE_CONFIG.clientInviteValue}`;

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcodeInput.trim().toLowerCase() === STORE_CONFIG.sellerPasscode.toLowerCase()) {
      setUnlocked(true);
      setPasscodeError(false);
      setPasscodeInput('');
      try {
        sessionStorage.setItem(SELLER_AUTH_KEY, 'true');
      } catch {
        /* ignore */
      }
      showToast('Seller Portal unlocked');
    } else {
      setPasscodeError(true);
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    try {
      sessionStorage.removeItem(SELLER_AUTH_KEY);
    } catch {
      /* ignore */
    }
    onClose();
  };

  const handleCategoryChange = (nextCat: ProductCategory) => {
    setCategory(nextCat);
    setSubCategory(CATEGORY_META[nextCat].subTypes[0]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    const numericOriginal = originalPrice ? Number(originalPrice) : undefined;
    if (!name.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) {
      showToast('Enter a valid product name and price');
      return;
    }

    const newProduct: Product = {
      id: `drop-${Date.now()}`,
      name: name.trim(),
      category,
      subCategory: subCategory.trim() || CATEGORY_META[category].subTypes[0],
      price: numericPrice,
      originalPrice:
        numericOriginal && !Number.isNaN(numericOriginal) && numericOriginal > numericPrice
          ? numericOriginal
          : undefined,
      badge: badgeChoice === 'NONE' ? undefined : badgeChoice,
      image: imagePreview.trim() || CATEGORY_META[category].coverImage,
      colors: [{ name: colorName.trim() || 'Default', hex: colorHex }],
      sizes: DEFAULT_SIZES[category],
      sizeNote: CATEGORY_META[category].sizeGuide,
      rating: 5.0,
      soldCount: 1,
      description:
        description.trim() ||
        `Freshly dropped ${subCategory.toLowerCase()} piece ready for quick delivery.`,
      highlights: ['Curated directly by seller', 'Fast order confirmation via WhatsApp'],
      inStock: true,
      featured: true,
      createdAt: new Date().toISOString(),
    };

    addCustomProduct(newProduct, notifyClients);
    setName('');
    setDescription('');
    setImagePreview('');
    onClose();
  };

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(privateInviteUrl);
      setCopiedInvite(true);
      showToast('Client registration link copied');
      setTimeout(() => setCopiedInvite(false), 1800);
    } catch {
      showToast('Copy the link manually');
    }
  };

  const handleCopyCatalogJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(products, null, 2));
      setCopiedJson(true);
      showToast('Catalog JSON copied');
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      showToast('Unable to copy JSON');
    }
  };

  const inputBase =
    'w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm font-medium text-[#111111] placeholder:font-normal placeholder:text-stone-400 transition focus:border-[#0A0A0A] focus:bg-white focus:ring-2 focus:ring-[#C89D3C]/30 focus:outline-none';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
          />

          <motion.div
            initial={{ y: 32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 32, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white text-[#111111] shadow-2xl sm:rounded-3xl"
          >
            {/* Obsidian Header */}
            <div className="bg-[#060606] px-5 py-4 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C89D3C]/15 text-[#E2B33C] ring-1 ring-[#C89D3C]/40">
                    {unlocked ? <ShieldCheck className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                  </div>
                  <div>
                    <h2 className="text-sm font-extrabold tracking-wide text-white uppercase sm:text-base">
                      Seller Portal
                    </h2>
                    <p className="text-[11px] text-stone-400">
                      {unlocked
                        ? 'Owner access • Manage drops & clients'
                        : 'Restricted to store owner only'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {unlocked && (
                    <button
                      onClick={handleLock}
                      className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-semibold text-stone-300 transition hover:border-[#C89D3C] hover:text-[#E2B33C]"
                    >
                      Lock
                    </button>
                  )}
                  <button
                    onClick={onClose}
                    aria-label="Close Seller Portal"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-stone-200 hover:bg-white/20"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {unlocked && (
                <div className="mt-3.5 grid grid-cols-2 gap-1.5 rounded-xl bg-white/8 p-1">
                  <button
                    onClick={() => setTab('publish')}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition ${
                      tab === 'publish'
                        ? 'bg-[#C89D3C] text-[#08080A]'
                        : 'text-stone-300 hover:text-white'
                    }`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Publish Drop
                  </button>
                  <button
                    onClick={() => setTab('clients')}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition ${
                      tab === 'clients'
                        ? 'bg-[#C89D3C] text-[#08080A]'
                        : 'text-stone-300 hover:text-white'
                    }`}
                  >
                    <Users className="h-3.5 w-3.5" />
                    Clients ({clients.length})
                  </button>
                </div>
              )}
            </div>

            {/* Passcode Gate (Blocks visitors & registered clients from Manager view) */}
            {!unlocked ? (
              <form onSubmit={handleUnlock} className="space-y-4 p-6">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700">
                    Owner Passcode
                  </label>
                  <input
                    type="password"
                    required
                    autoFocus
                    value={passcodeInput}
                    onChange={(e) => {
                      setPasscodeInput(e.target.value);
                      setPasscodeError(false);
                    }}
                    placeholder="Enter seller passcode"
                    className={inputBase}
                  />
                  {passcodeError && (
                    <p className="mt-1.5 text-xs font-semibold text-red-600">
                      Incorrect passcode. This portal is restricted to the store owner.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0A0A0A] py-3 text-xs font-bold tracking-wider text-white uppercase transition hover:bg-[#C89D3C] hover:text-[#0A0A0A]"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Unlock Seller Portal
                </button>
              </form>
            ) : tab === 'publish' ? (
              <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-800">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Italian Leather Corporate Oxford"
                    className={inputBase}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-stone-800">
                      Department
                    </label>
                    <CustomSelect<ProductCategory>
                      value={category}
                      options={DEPARTMENT_OPTIONS}
                      onChange={handleCategoryChange}
                      variant="light"
                      ariaLabel="Select department"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-stone-800">
                      Wear Type / Sub-Category
                    </label>
                    <input
                      type="text"
                      value={subCategory}
                      onChange={(e) => setSubCategory(e.target.value)}
                      placeholder="e.g., Sneakers"
                      className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-xs font-semibold text-[#111111] placeholder:font-normal placeholder:text-stone-400 transition focus:border-[#0A0A0A] focus:bg-white focus:ring-2 focus:ring-[#C89D3C]/30 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Quick-tap Sub-Type Suggestions */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-stone-500">Quick types:</span>
                  {CATEGORY_META[category].subTypes.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setSubCategory(st)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                        subCategory === st
                          ? 'bg-[#0A0A0A] text-[#E2B33C]'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-stone-800">Price *</label>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className={inputBase}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-stone-800">
                      Old Price
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={originalPrice}
                      onChange={(e) => setOriginalPrice(e.target.value)}
                      placeholder="Optional"
                      className={inputBase}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-stone-800">Badge</label>
                    <CustomSelect<BadgeChoice>
                      value={badgeChoice}
                      options={BADGE_OPTIONS}
                      onChange={setBadgeChoice}
                      variant="light"
                      align="right"
                      ariaLabel="Select badge"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="mb-1.5 block text-xs font-bold text-stone-800">
                      Color Label
                    </label>
                    <input
                      type="text"
                      value={colorName}
                      onChange={(e) => setColorName(e.target.value)}
                      placeholder="e.g., Obsidian Black"
                      className={inputBase}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-stone-800">Swatch</label>
                    <input
                      type="color"
                      value={colorHex}
                      onChange={(e) => setColorHex(e.target.value)}
                      className="h-[42px] w-full cursor-pointer rounded-xl border border-stone-300 bg-stone-50 p-1"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-800">
                    Product Photo (Upload or Paste URL)
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-dashed border-stone-400 bg-stone-50 px-3.5 py-2.5 text-xs font-bold text-[#111111] transition hover:border-[#0A0A0A] hover:bg-stone-100">
                      <Upload className="h-3.5 w-3.5" />
                      Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="url"
                      value={imagePreview.startsWith('data:') ? '' : imagePreview}
                      onChange={(e) => setImagePreview(e.target.value)}
                      placeholder="Or paste image URL..."
                      className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-xs font-medium text-[#111111] placeholder:text-stone-400 focus:border-[#0A0A0A] focus:bg-white focus:outline-none"
                    />
                  </div>
                  {imagePreview && (
                    <div className="mt-2 flex items-center gap-2">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="h-12 w-12 rounded-lg object-cover ring-1 ring-stone-300"
                      />
                      <span className="text-[11px] font-semibold text-[#8D6C22]">
                        Photo ready to publish
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-800">
                    Short Description
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Fabric, fit notes, pack count..."
                    className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-xs font-medium text-[#111111] placeholder:font-normal placeholder:text-stone-400 transition focus:border-[#0A0A0A] focus:bg-white focus:ring-2 focus:ring-[#C89D3C]/30 focus:outline-none"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-[#C89D3C]/35 bg-[#FBF4E4]/70 px-3.5 py-2.5 text-xs">
                  <input
                    type="checkbox"
                    checked={notifyClients}
                    onChange={(e) => setNotifyClients(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#0A0A0A]"
                  />
                  <span className="flex items-center gap-1.5 font-bold text-[#111111]">
                    <BellRing className="h-3.5 w-3.5 text-[#8D6C22]" />
                    Notify registered clients when published
                  </span>
                </label>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0A0A0A] py-3 text-sm font-bold text-white transition hover:bg-[#C89D3C] hover:text-[#0A0A0A]"
                >
                  <Plus className="h-4 w-4" />
                  Publish Drop to Live Store
                </button>

                {customItems.length > 0 && (
                  <div className="border-t border-stone-200 pt-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold text-stone-700">
                        Published Drops ({customItems.length})
                      </span>
                      <button
                        type="button"
                        onClick={resetCustomProducts}
                        className="text-[11px] font-semibold text-red-600 hover:underline"
                      >
                        Reset custom items
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {customItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between rounded-xl bg-stone-100 px-3 py-2 text-xs"
                        >
                          <span className="truncate font-semibold text-[#111111]">
                            {item.name}{' '}
                            <span className="text-stone-500">({item.subCategory})</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteCustomProduct(item.id)}
                            className="text-stone-500 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="border-t border-stone-200 pt-3">
                  <button
                    type="button"
                    onClick={handleCopyCatalogJson}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-stone-100 py-2.5 text-xs font-bold text-stone-800 hover:bg-stone-200"
                  >
                    {copiedJson ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#8D6C22]" />
                        Copied Catalog JSON
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Export Catalog JSON
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
                <div className="rounded-2xl border border-[#C89D3C]/40 bg-[#FBF4E4]/70 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#111111]">
                    <Link2 className="h-4 w-4 text-[#8D6C22]" />
                    Direct Client Registration Link
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-stone-600">
                    Share this link or let shoppers tap Sign Up in the navbar to join your client
                    list for drop notifications:
                  </p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <code className="min-w-0 flex-1 truncate rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-[11px] font-semibold text-[#111111]">
                      {privateInviteUrl}
                    </code>
                    <button
                      onClick={handleCopyInvite}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0A0A0A] px-3 py-2 text-[11px] font-bold text-white hover:bg-[#C89D3C] hover:text-[#0A0A0A]"
                    >
                      {copiedInvite ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      Copy
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="mb-2 text-xs font-extrabold tracking-wide text-stone-600 uppercase">
                    Registered Clients ({clients.length})
                  </h3>

                  {clients.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-stone-300 p-6 text-center text-xs text-stone-500">
                      No clients registered yet. Shoppers who sign up will appear right here.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {clients.map((c) => {
                        const cleanDigits = c.phone.replace(/[^\d]/g, '');
                        return (
                          <div
                            key={c.id}
                            className="rounded-2xl border border-stone-200 bg-stone-50 p-3.5 text-xs"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-sm font-bold text-[#111111]">{c.fullName}</p>
                                <p className="text-[11px] text-stone-600">
                                  {c.phone}
                                  {c.email ? ` • ${c.email}` : ''}
                                </p>
                              </div>
                              {cleanDigits && (
                                <a
                                  href={`https://wa.me/${cleanDigits}?text=${encodeURIComponent(
                                    `Hi ${c.fullName}! Fresh items just dropped on ${STORE_CONFIG.brandName}: ${window.location.origin}${window.location.pathname}`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-full bg-[#0A0A0A] px-2.5 py-1 text-[11px] font-bold text-[#E2B33C] hover:bg-[#C89D3C] hover:text-[#0A0A0A]"
                                >
                                  <MessageCircle className="h-3 w-3" />
                                  Alert
                                </a>
                              )}
                            </div>
                            <div className="mt-2 flex flex-wrap gap-1">
                              {c.preferredCategories.map((cat) => (
                                <span
                                  key={cat}
                                  className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-stone-700 ring-1 ring-stone-200"
                                >
                                  {CATEGORY_META[cat].label}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
