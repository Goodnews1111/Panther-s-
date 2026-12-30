import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Upload,
  Plus,
  Trash2,
  Copy,
  Check,
  Sparkles,
  Users,
  BellRing,
  Link2,
  MessageCircle,
  Eye,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { Product, ProductCategory } from '../types/product';
import { useShop } from '../context/ShopContext';
import { CATEGORY_META, CATEGORY_ORDER } from '../data/products';

interface SellerStudioModalProps {
  open: boolean;
  onClose: () => void;
  onPreviewClientRegistration: () => void;
}

const DEFAULT_SIZES: Record<ProductCategory, string[]> = {
  footwear: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
  corporate: ['S', 'M', 'L', 'XL', 'XXL'],
  casual: ['S', 'M', 'L', 'XL', 'XXL'],
  trousers: ['28', '30', '32', '34', '36', '38'],
  boxers: ['S', 'M', 'L', 'XL', 'XXL'],
};

export function SellerStudioModal({
  open,
  onClose,
  onPreviewClientRegistration,
}: SellerStudioModalProps) {
  const {
    products,
    clients,
    customProductIds,
    addCustomProduct,
    deleteCustomProduct,
    resetCustomProducts,
    showToast,
  } = useShop();

  const [tab, setTab] = useState<'publish' | 'clients'>('publish');

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('footwear');
  const [subCategory, setSubCategory] = useState(CATEGORY_META.footwear.subTypes[0]);
  const [price, setPrice] = useState('55');
  const [originalPrice, setOriginalPrice] = useState('70');
  const [colorName, setColorName] = useState('Obsidian Black');
  const [colorHex, setColorHex] = useState('#14161A');
  const [badge, setBadge] = useState<Product['badge']>('NEW DROP');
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
    const numericOriginal = Number(originalPrice);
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
        !Number.isNaN(numericOriginal) && numericOriginal > numericPrice
          ? numericOriginal
          : undefined,
      badge,
      image: imagePreview.trim() || CATEGORY_META[category].coverImage,
      colors: [{ name: colorName.trim() || 'Default', hex: colorHex }],
      sizes: DEFAULT_SIZES[category],
      sizeNote: CATEGORY_META[category].sizeGuide,
      rating: 5.0,
      soldCount: 1,
      description:
        description.trim() ||
        `Freshly dropped ${subCategory.toLowerCase()} piece ready for quick delivery.`,
      highlights: ['Curated directly by seller', 'Fast order confirmation via chat'],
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
      showToast('Private VIP Client Invite Link copied!');
      setTimeout(() => setCopiedInvite(false), 1800);
    } catch {
      showToast('Copy the link manually');
    }
  };

  const handleCopyCatalogJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(products, null, 2));
      setCopiedJson(true);
      showToast('Catalog JSON copied!');
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      showToast('Unable to copy JSON');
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
            className="fixed inset-0 bg-[#0E1116]/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
          >
            {/* Header */}
            <div className="bg-[#0E1116] px-5 py-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-[#C49A45]" />
                    <h2 className="font-display text-base font-extrabold">
                      Seller Portal & Drop Manager
                    </h2>
                  </div>
                  <p className="text-[11px] text-stone-400">
                    Publish new pieces, trigger client alerts & share private client invites
                  </p>
                </div>
                <button
                  onClick={onClose}
                  aria-label="Close Seller Portal"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-stone-200 hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-1.5 rounded-xl bg-white/8 p-1">
                <button
                  onClick={() => setTab('publish')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition ${
                    tab === 'publish'
                      ? 'bg-white text-[#0E1116]'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Publish New Drop
                </button>
                <button
                  onClick={() => setTab('clients')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition ${
                    tab === 'clients'
                      ? 'bg-white text-[#0E1116]'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  Clients & Invite ({clients.length})
                </button>
              </div>
            </div>

            {tab === 'publish' ? (
              <form onSubmit={handleSubmit} className="flex-1 space-y-3.5 overflow-y-auto px-5 py-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Italian Leather Corporate Oxford"
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#0F5132] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-stone-700">Department</label>
                    <select
                      value={category}
                      onChange={(e) => handleCategoryChange(e.target.value as ProductCategory)}
                      className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold focus:border-[#0F5132] focus:outline-none"
                    >
                      {CATEGORY_ORDER.map((cat) => (
                        <option key={cat} value={cat}>
                          {CATEGORY_META[cat].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-stone-700">
                      Wear Type / Sub-Category
                    </label>
                    <input
                      list="subtype-suggestions"
                      value={subCategory}
                      onChange={(e) => setSubCategory(e.target.value)}
                      placeholder="e.g., Corporate Shoes"
                      className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold focus:border-[#0F5132] focus:outline-none"
                    />
                    <datalist id="subtype-suggestions">
                      {CATEGORY_META[category].subTypes.map((st) => (
                        <option key={st} value={st} />
                      ))}
                    </datalist>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-stone-700">Price *</label>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#0F5132] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-stone-700">Old Price</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={originalPrice}
                      onChange={(e) => setOriginalPrice(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#0F5132] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-stone-700">Badge</label>
                    <select
                      value={badge ?? 'NEW DROP'}
                      onChange={(e) => setBadge(e.target.value as Product['badge'])}
                      className="w-full rounded-xl border border-stone-200 bg-white px-2 py-2 text-xs font-semibold focus:border-[#0F5132] focus:outline-none"
                    >
                      <option value="NEW DROP">NEW DROP</option>
                      <option value="SIGNATURE">SIGNATURE</option>
                      <option value="PACK DEAL">PACK DEAL</option>
                      <option value="BESTSELLER">BESTSELLER</option>
                      <option value="LIMITED">LIMITED</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="mb-1 block text-xs font-bold text-stone-700">
                      Color Label
                    </label>
                    <input
                      type="text"
                      value={colorName}
                      onChange={(e) => setColorName(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#0F5132] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-stone-700">Swatch</label>
                    <input
                      type="color"
                      value={colorHex}
                      onChange={(e) => setColorHex(e.target.value)}
                      className="h-9.5 w-full cursor-pointer rounded-xl border border-stone-200 bg-white p-1"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700">
                    Product Photo (Upload or Paste URL)
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-dashed border-stone-300 bg-[#F7F6F3] px-3 py-2 text-xs font-semibold text-stone-700 hover:border-[#0F5132]">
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
                      className="min-w-0 flex-1 rounded-xl border border-stone-200 px-3 py-2 text-xs focus:border-[#0F5132] focus:outline-none"
                    />
                  </div>
                  {imagePreview && (
                    <div className="mt-2 flex items-center gap-2">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="h-12 w-12 rounded-lg object-cover ring-1 ring-stone-200"
                      />
                      <span className="text-[11px] font-semibold text-[#0F5132]">
                        Photo ready to publish
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700">
                    Short Description
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Fabric, fit notes, pack count..."
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs focus:border-[#0F5132] focus:outline-none"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-[#0F5132]/20 bg-[#E8F3EE]/60 px-3.5 py-2.5 text-xs">
                  <input
                    type="checkbox"
                    checked={notifyClients}
                    onChange={(e) => setNotifyClients(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#0F5132]"
                  />
                  <span className="flex items-center gap-1.5 font-bold text-[#0F5132]">
                    <BellRing className="h-3.5 w-3.5" />
                    Notify registered clients when published
                  </span>
                </label>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0E1116] py-3 text-sm font-bold text-white transition hover:bg-[#0F5132]"
                >
                  <Plus className="h-4 w-4" />
                  Publish Drop to Live Store
                </button>

                {customItems.length > 0 && (
                  <div className="border-t border-stone-100 pt-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold text-stone-600">
                        Published Drops ({customItems.length})
                      </span>
                      <button
                        type="button"
                        onClick={resetCustomProducts}
                        className="text-[11px] font-semibold text-red-500 hover:underline"
                      >
                        Reset custom items
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {customItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between rounded-xl bg-[#F7F6F3] px-3 py-2 text-xs"
                        >
                          <span className="truncate font-semibold text-[#111315]">
                            {item.name}{' '}
                            <span className="text-stone-400">({item.subCategory})</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteCustomProduct(item.id)}
                            className="text-stone-400 hover:text-red-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="border-t border-stone-100 pt-3">
                  <button
                    type="button"
                    onClick={handleCopyCatalogJson}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-stone-100 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-200"
                  >
                    {copiedJson ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#0F5132]" />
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
              <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
                {/* Private Invite Link Box */}
                <div className="rounded-2xl border border-[#C49A45]/40 bg-[#FBF5E8] p-4">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#111315]">
                    <Link2 className="h-4 w-4 text-[#0F5132]" />
                    Hidden Client Registration Link
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-stone-600">
                    Regular visitors never see a signup button. Share this private link with trusted
                    customers so they can register and receive new drop alerts:
                  </p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <code className="min-w-0 flex-1 truncate rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-[11px] font-semibold text-[#0E1116]">
                      {privateInviteUrl}
                    </code>
                    <button
                      onClick={handleCopyInvite}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0E1116] px-3 py-2 text-[11px] font-bold text-white hover:bg-[#0F5132]"
                    >
                      {copiedInvite ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      Copy
                    </button>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        onClose();
                        onPreviewClientRegistration();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5132] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#0A3A24]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Test / Open Registration Form
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `Hey! Here is your private client invite to ${STORE_CONFIG.brandName} so you get notified first when new wears & footwear drop:\n${privateInviteUrl}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-[11px] font-bold text-[#111315] hover:bg-stone-50"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#0F5132]" />
                      Share Invite on WhatsApp
                    </a>
                  </div>
                </div>

                {/* Registered Clients Roster */}
                <div>
                  <h3 className="mb-2 text-xs font-extrabold tracking-wide text-stone-500 uppercase">
                    Registered VIP Clients ({clients.length})
                  </h3>

                  {clients.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-stone-200 p-6 text-center text-xs text-stone-500">
                      No clients registered yet. Use the button above to test registering as a VIP
                      client, then publish a new drop to see instant notifications fire!
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {clients.map((c) => {
                        const cleanDigits = c.phone.replace(/[^\d]/g, '');
                        return (
                          <div
                            key={c.id}
                            className="rounded-2xl border border-stone-200 bg-white p-3.5 text-xs"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-display text-sm font-bold text-[#111315]">
                                  {c.fullName}
                                </p>
                                <p className="text-[11px] text-stone-500">
                                  {c.phone}
                                  {c.email ? ` • ${c.email}` : ''}
                                </p>
                              </div>
                              {cleanDigits && (
                                <a
                                  href={`https://wa.me/${cleanDigits}?text=${encodeURIComponent(
                                    `Hi ${c.fullName}! Fresh items just dropped on ${STORE_CONFIG.brandName}. Check them out here: ${window.location.origin}${window.location.pathname}`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-full bg-[#E8F3EE] px-2.5 py-1 text-[11px] font-bold text-[#0F5132] hover:bg-[#0F5132] hover:text-white"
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
                                  className="rounded-full bg-[#F7F6F3] px-2 py-0.5 text-[10px] font-semibold text-stone-600"
                                >
                                  {CATEGORY_META[cat].label}
                                </span>
                              ))}
                              {c.preferredShoeSize && (
                                <span className="rounded-full bg-[#FBF5E8] px-2 py-0.5 text-[10px] font-semibold text-[#8A671F]">
                                  Shoes: {c.preferredShoeSize}
                                </span>
                              )}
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
