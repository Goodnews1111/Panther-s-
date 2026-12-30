export type ProductCategory = 'footwear' | 'corporate' | 'casual' | 'trousers' | 'boxers';

export type CategoryFilter = 'all' | ProductCategory | 'featured';

export type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'popular';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  /** Specific style/type within the department, e.g. "Sneakers", "Loafers", "Corporate Pants", "Boxer Packs" */
  subCategory: string;
  price: number;
  originalPrice?: number;
  badge?: 'NEW DROP' | 'SIGNATURE' | 'PACK DEAL' | 'BESTSELLER' | 'LIMITED';
  image: string;
  colors: ProductColor[];
  sizes: string[];
  sizeNote: string;
  rating: number;
  soldCount: number;
  description: string;
  highlights: string[];
  inStock: boolean;
  featured?: boolean;
  createdAt?: string;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  image: string;
  price: number;
  originalPrice?: number;
  size: string;
  color: ProductColor;
  quantity: number;
  category: ProductCategory;
  subCategory: string;
}

export interface ClientMember {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  preferredCategories: ProductCategory[];
  preferredShoeSize?: string;
  preferredWearSize?: string;
  browserPushEnabled: boolean;
  registeredAt: string;
}

export interface DropNotification {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  category: ProductCategory;
  subCategory: string;
  price: number;
  message: string;
  createdAt: string;
  readByClientIds: string[];
}
