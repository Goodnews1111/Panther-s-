import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_PRODUCTS } from '../data/products';
import {
  CartItem,
  ClientMember,
  DropNotification,
  Product,
  ProductCategory,
  ProductColor,
} from '../types/product';

interface RegisterClientInput {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  preferredCategories: ProductCategory[];
  browserPushEnabled: boolean;
}

type LoginResult =
  | { ok: true; member: ClientMember }
  | { ok: false; error: string };

type ActionResult =
  | { ok: true }
  | { ok: false; error: string };

interface ShopContextValue {
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
  cartCount: number;
  cartSubtotal: number;
  cartSavings: number;
  toastMessage: string | null;
  // Client VIP Registry & Drop Notifications
  clients: ClientMember[];
  activeClient: ClientMember | null;
  notifications: DropNotification[];
  unreadNotificationsCount: number;
  clientNotifications: DropNotification[];
  registerClient: (input: RegisterClientInput) => ClientMember;
  loginClient: (identifier: string, password: string) => LoginResult;
  resetClientPassword: (email: string, phone: string, newPassword: string) => ActionResult;
  changeClientPassword: (currentPassword: string, newPassword: string) => ActionResult;
  signOutClient: () => void;
  updateClientPreferences: (categories: ProductCategory[], browserPushEnabled: boolean) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  // Cart & Wishlist
  addToCart: (product: Product, size: string, color: ProductColor, quantity?: number) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => boolean;
  isWishlisted: (productId: string) => boolean;
  markViewed: (productId: string) => void;
  showToast: (msg: string) => void;
  // Seller Catalog & Drop Broadcast
  addCustomProduct: (product: Product, notifyClients?: boolean) => void;
  deleteCustomProduct: (productId: string) => void;
  resetCustomProducts: () => void;
  customProductIds: string[];
}

const ShopContext = createContext<ShopContextValue | null>(null);

const STORAGE_KEYS = {
  CART: 'panther_shop_cart_v2',
  WISHLIST: 'panther_shop_wishlist_v2',
  VIEWED: 'panther_shop_viewed_v2',
  CUSTOM_PRODUCTS: 'panther_shop_custom_products_v2',
  CLIENTS: 'panther_vip_clients_v2',
  ACTIVE_CLIENT_ID: 'panther_active_client_id_v2',
  NOTIFICATIONS: 'panther_drop_notifications_v2',
};

const SEED_NOTIFICATIONS: DropNotification[] = [
  {
    id: 'drop-welcome-1',
    productId: 'corporate-pleated-trousers',
    productName: 'Executive Pleated Tailored Trousers',
    productImage: '/images/trousers-tailored.jpg',
    category: 'corporate',
    subCategory: 'Corporate Trousers',
    price: 44,
    message: 'New Corporate Wears drop just arrived in Deep Charcoal & Warm Stone.',
    createdAt: '2026-12-29T14:30:00Z',
    readByClientIds: [],
  },
  {
    id: 'drop-welcome-2',
    productId: 'footwear-espresso-loafer',
    productName: 'Espresso Suede Lug-Sole Loafers',
    productImage: '/images/shoes-loafer.jpg',
    category: 'footwear',
    subCategory: 'Loafers',
    price: 74,
    message: 'Limited batch of Espresso Suede Loafers (EU 40–45) is now live.',
    createdAt: '2026-12-29T09:00:00Z',
    readByClientIds: [],
  },
];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function normalizePhoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

function phonesMatch(a: string, b: string): boolean {
  const da = normalizePhoneDigits(a);
  const db = normalizePhoneDigits(b);
  if (!da || !db) return false;
  if (da === db) return true;
  return da.length >= 10 && db.length >= 10 && da.slice(-10) === db.slice(-10);
}

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [customProducts, setCustomProducts] = useState<Product[]>(() =>
    readStorage<Product[]>(STORAGE_KEYS.CUSTOM_PRODUCTS, [])
  );
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_KEYS.CART, []));
  const [wishlistsByClient, setWishlistsByClient] = useState<Record<string, string[]>>(() => {
    const raw = readStorage<Record<string, string[]> | string[]>(STORAGE_KEYS.WISHLIST, {});
    // Cleanly ignore legacy unauthenticated array format so visitors never inherit saved items
    return Array.isArray(raw) ? {} : raw;
  });
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.VIEWED, [])
  );
  const [clients, setClients] = useState<ClientMember[]>(() =>
    readStorage<ClientMember[]>(STORAGE_KEYS.CLIENTS, [])
  );
  const [activeClientId, setActiveClientId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.ACTIVE_CLIENT_ID, null)
  );
  const [notifications, setNotifications] = useState<DropNotification[]>(() =>
    readStorage<DropNotification[]>(STORAGE_KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS)
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const products = useMemo(() => [...customProducts, ...INITIAL_PRODUCTS], [customProducts]);
  const customProductIds = useMemo(() => customProducts.map((p) => p.id), [customProducts]);

  const activeClient = useMemo(
    () => clients.find((c) => c.id === activeClientId) ?? null,
    [clients, activeClientId]
  );

  // Watchlist belongs strictly to the signed-in registered client (always empty for visitors)
  const wishlist = useMemo(
    () => (activeClient ? wishlistsByClient[activeClient.id] ?? [] : []),
    [activeClient, wishlistsByClient]
  );

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlistsByClient));
    } catch {
      /* ignore */
    }
  }, [wishlistsByClient]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.VIEWED, JSON.stringify(recentlyViewed));
    } catch {
      /* ignore */
    }
  }, [recentlyViewed]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_PRODUCTS, JSON.stringify(customProducts));
    } catch {
      /* ignore */
    }
  }, [customProducts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
    } catch {
      /* ignore */
    }
  }, [clients]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_CLIENT_ID, JSON.stringify(activeClientId));
    } catch {
      /* ignore */
    }
  }, [activeClientId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    } catch {
      /* ignore */
    }
  }, [notifications]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const registerClient = useCallback(
    (input: RegisterClientInput) => {
      const normalizedPhone = input.phone.trim();
      const normalizedEmail = input.email.trim().toLowerCase();
      const existing = clients.find(
        (c) =>
          phonesMatch(c.phone, normalizedPhone) ||
          c.email?.toLowerCase() === normalizedEmail
      );

      if (existing) {
        const updated: ClientMember = {
          ...existing,
          fullName: input.fullName.trim() || existing.fullName,
          phone: normalizedPhone || existing.phone,
          email: input.email.trim(),
          password: input.password || existing.password,
          preferredCategories:
            input.preferredCategories.length > 0
              ? input.preferredCategories
              : existing.preferredCategories,
          browserPushEnabled: input.browserPushEnabled,
        };
        setClients((prev) => prev.map((c) => (c.id === existing.id ? updated : c)));
        setActiveClientId(existing.id);
        showToast(`Welcome back, ${updated.fullName}! Drop alerts are active.`);
        return updated;
      }

      const member: ClientMember = {
        id: `client-${Date.now()}`,
        fullName: input.fullName.trim(),
        phone: normalizedPhone,
        email: input.email.trim(),
        password: input.password,
        preferredCategories:
          input.preferredCategories.length > 0
            ? input.preferredCategories
            : ['footwear', 'corporate', 'casual', 'trousers', 'boxers'],
        browserPushEnabled: input.browserPushEnabled,
        registeredAt: new Date().toISOString(),
      };

      setClients((prev) => [member, ...prev]);
      setActiveClientId(member.id);
      showToast(`Registered — you'll be notified when new items drop.`);
      return member;
    },
    [clients, showToast]
  );

  const loginClient = useCallback(
    (identifier: string, password: string): LoginResult => {
      const trimmed = identifier.trim();
      if (!trimmed) {
        return { ok: false, error: 'Enter your phone number or email.' };
      }

      const lower = trimmed.toLowerCase();
      const matched = clients.find(
        (c) =>
          phonesMatch(c.phone, trimmed) ||
          (c.email && c.email.toLowerCase() === lower)
      );

      if (!matched) {
        return {
          ok: false,
          error: 'No client account found for that phone or email. Switch to Sign Up to register.',
        };
      }

      if (matched.password && matched.password !== password) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }

      setActiveClientId(matched.id);
      showToast(`Welcome back, ${matched.fullName}`);
      return { ok: true, member: matched };
    },
    [clients, showToast]
  );

  const resetClientPassword = useCallback(
    (email: string, phone: string, newPassword: string): ActionResult => {
      const cleanEmail = email.trim().toLowerCase();
      const cleanPhone = phone.trim();
      if (!cleanEmail || !cleanPhone) {
        return { ok: false, error: 'Enter both your registered email and phone number.' };
      }
      if (newPassword.trim().length < 4) {
        return { ok: false, error: 'New password must be at least 4 characters.' };
      }

      const matched = clients.find(
        (c) => c.email?.toLowerCase() === cleanEmail && phonesMatch(c.phone, cleanPhone)
      );

      if (!matched) {
        return {
          ok: false,
          error: 'No client account matches that email and phone number combination.',
        };
      }

      setClients((prev) =>
        prev.map((c) => (c.id === matched.id ? { ...c, password: newPassword.trim() } : c))
      );
      setActiveClientId(matched.id);
      showToast('Password reset successfully — you are now signed in');
      return { ok: true };
    },
    [clients, showToast]
  );

  const changeClientPassword = useCallback(
    (currentPassword: string, newPassword: string): ActionResult => {
      if (!activeClient) {
        return { ok: false, error: 'You must be signed in to change your password.' };
      }
      if (activeClient.password && activeClient.password !== currentPassword) {
        return { ok: false, error: 'Current password is incorrect.' };
      }
      if (newPassword.trim().length < 4) {
        return { ok: false, error: 'New password must be at least 4 characters.' };
      }

      setClients((prev) =>
        prev.map((c) => (c.id === activeClient.id ? { ...c, password: newPassword.trim() } : c))
      );
      showToast('Password updated successfully');
      return { ok: true };
    },
    [activeClient, showToast]
  );

  const signOutClient = useCallback(() => {
    setActiveClientId(null);
    showToast('Signed out');
  }, [showToast]);

  const updateClientPreferences = useCallback(
    (categories: ProductCategory[], browserPushEnabled: boolean) => {
      if (!activeClientId) return;
      setClients((prev) =>
        prev.map((c) =>
          c.id === activeClientId
            ? { ...c, preferredCategories: categories, browserPushEnabled }
            : c
        )
      );
      showToast('Drop alert preferences updated');
    },
    [activeClientId, showToast]
  );

  // Filter notifications relevant to the active VIP client's chosen categories
  const clientNotifications = useMemo(() => {
    if (!activeClient) return [];
    if (activeClient.preferredCategories.length === 0) return notifications;
    return notifications.filter((n) => activeClient.preferredCategories.includes(n.category));
  }, [activeClient, notifications]);

  const unreadNotificationsCount = useMemo(() => {
    if (!activeClient) return 0;
    return clientNotifications.filter((n) => !n.readByClientIds.includes(activeClient.id)).length;
  }, [activeClient, clientNotifications]);

  const markNotificationRead = useCallback(
    (notificationId: string) => {
      if (!activeClientId) return;
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId && !n.readByClientIds.includes(activeClientId)
            ? { ...n, readByClientIds: [...n.readByClientIds, activeClientId] }
            : n
        )
      );
    },
    [activeClientId]
  );

  const markAllNotificationsRead = useCallback(() => {
    if (!activeClientId) return;
    setNotifications((prev) =>
      prev.map((n) =>
        n.readByClientIds.includes(activeClientId)
          ? n
          : { ...n, readByClientIds: [...n.readByClientIds, activeClientId] }
      )
    );
  }, [activeClientId]);

  const addToCart = useCallback(
    (product: Product, size: string, color: ProductColor, quantity = 1) => {
      const key = `${product.id}__${size}__${color.name}`;
      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: i.quantity + quantity } : i
          );
        }
        return [
          {
            key,
            productId: product.id,
            name: product.name,
            image: product.image,
            price: product.price,
            originalPrice: product.originalPrice,
            size,
            color,
            quantity,
            category: product.category,
            subCategory: product.subCategory,
          },
          ...prev,
        ];
      });
      showToast(`Added ${product.name} (${size}) to bag`);
    },
    [showToast]
  );

  const updateQuantity = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string): boolean => {
      if (!activeClient) {
        showToast('Sign in as a registered client to save items to your watchlist');
        return false;
      }

      const clientId = activeClient.id;
      setWishlistsByClient((prev) => {
        const current = prev[clientId] ?? [];
        const exists = current.includes(productId);
        showToast(exists ? 'Removed from your watchlist' : 'Saved to your watchlist');
        return {
          ...prev,
          [clientId]: exists
            ? current.filter((id) => id !== productId)
            : [productId, ...current],
        };
      });
      return true;
    },
    [activeClient, showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => Boolean(activeClient) && wishlist.includes(productId),
    [activeClient, wishlist]
  );

  const markViewed = useCallback((productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 8));
  }, []);

  const addCustomProduct = useCallback(
    (product: Product, notifyClients = true) => {
      setCustomProducts((prev) => [product, ...prev]);

      if (notifyClients) {
        const dropNote: DropNotification = {
          id: `drop-${Date.now()}`,
          productId: product.id,
          productName: product.name,
          productImage: product.image,
          category: product.category,
          subCategory: product.subCategory,
          price: product.price,
          message: `Just dropped in ${product.subCategory}: ${product.name} is now available!`,
          createdAt: new Date().toISOString(),
          readByClientIds: [],
        };
        setNotifications((prev) => [dropNote, ...prev]);

        // Fire real browser notification if the registered client granted permission
        if (
          activeClient?.browserPushEnabled &&
          activeClient.preferredCategories.includes(product.category) &&
          typeof window !== 'undefined' &&
          'Notification' in window &&
          Notification.permission === 'granted'
        ) {
          try {
            new Notification(`New Drop: ${product.name}`, {
              body: `Now live in ${product.subCategory} — tap to reserve your size.`,
              icon: product.image,
            });
          } catch {
            /* ignore browser notification restriction */
          }
        }

        const matchedClientsCount = clients.filter((c) =>
          c.preferredCategories.includes(product.category)
        ).length;

        showToast(
          matchedClientsCount > 0
            ? `Published "${product.name}" & notified ${matchedClientsCount} registered ${
                matchedClientsCount === 1 ? 'client' : 'clients'
              }!`
            : `Published "${product.name}" — Drop alert queued for registered clients`
        );
      } else {
        showToast(`Published "${product.name}" to catalog`);
      }
    },
    [activeClient, clients, showToast]
  );

  const deleteCustomProduct = useCallback(
    (productId: string) => {
      setCustomProducts((prev) => prev.filter((p) => p.id !== productId));
      setNotifications((prev) => prev.filter((n) => n.productId !== productId));
      showToast('Removed custom item');
    },
    [showToast]
  );

  const resetCustomProducts = useCallback(() => {
    setCustomProducts([]);
    showToast('Restored default catalog');
  }, [showToast]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const cartSavings = useMemo(
    () =>
      cart.reduce((sum, item) => {
        if (!item.originalPrice || item.originalPrice <= item.price) return sum;
        return sum + (item.originalPrice - item.price) * item.quantity;
      }, 0),
    [cart]
  );

  return (
    <ShopContext.Provider
      value={{
        products,
        cart,
        wishlist,
        recentlyViewed,
        cartCount,
        cartSubtotal,
        cartSavings,
        toastMessage,
        clients,
        activeClient,
        notifications,
        unreadNotificationsCount,
        clientNotifications,
        registerClient,
        loginClient,
        resetClientPassword,
        changeClientPassword,
        signOutClient,
        updateClientPreferences,
        markNotificationRead,
        markAllNotificationsRead,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted,
        markViewed,
        showToast,
        addCustomProduct,
        deleteCustomProduct,
        resetCustomProducts,
        customProductIds,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used inside ShopProvider');
  return ctx;
}
