export type OccasionFilter = 'All' | 'Black Tie' | 'Garden Party' | 'City Cocktail' | 'Bridesmaid';
export type LengthFilter = 'All' | 'Midi' | 'Maxi' | 'Cocktail';
export type PriceRangeFilter = 'all' | 'under-10k' | '10k-15k' | 'above-15k';
export type SortMode = 'featured' | 'price-asc' | 'price-desc' | 'rating-desc';
export type DressSize = 'XS' | 'S' | 'M' | 'L' | 'XL';
export type ProportionLength = 'Petite (55")' | 'Standard (58")' | 'Tall (61")';
export type PaletteKey = 'sage' | 'rose' | 'lilac' | 'ink';
export type ViewRoute = 'storefront' | 'bridesmaid' | 'detail' | 'checkout' | 'admin';
export type ShippingMethod = 'express' | 'rush';
export type PaymentMethod = 'upi' | 'card' | 'cod';
export type OrderStatus = 'Placed' | 'Hemming' | 'Shipped' | 'Delivered';

export interface DressSwatch {
  name: string;
  hex: string;
  img?: string;
}

export interface DressGalleryItem {
  img: string;
  alt: string;
  label?: string;
}

export interface Dress {
  id: number;
  name: string;
  occasion: Exclude<OccasionFilter, 'All'>;
  length: Exclude<LengthFilter, 'All'>;
  fabric: string;
  fabricShort: string;
  price: number;
  mrp: number;
  rating: number;
  reviewCount: number;
  stock?: number;
  assured?: boolean;
  img: string;
  backdrop: string;
  description: string;
  constructionNote: string;
  modelNote: string;
  inStorefront: boolean;
  swatches: DressSwatch[];
  gallery: DressGalleryItem[];
}

export interface BagItem {
  id: string;
  type: 'dress' | 'swatch-kit';
  dressId?: number;
  name: string;
  shadeName: string;
  size?: DressSize;
  proportion?: ProportionLength;
  price: number;
  mrp: number;
  qty: number;
  img?: string;
  backdrop?: string;
}

export interface OrderItemSummary {
  name: string;
  shadeName: string;
  size?: DressSize;
  qty: number;
  price: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  pincode: string;
  paymentLabel: string;
  shippingLabel: string;
  total: number;
  status: OrderStatus;
  items: OrderItemSummary[];
}

export interface PaletteDressEntry {
  dressId: number;
  name: string;
  role: string;
  price: number;
  mrp: number;
  rating: number;
  reviewCount: number;
  img: string;
  bg: string;
}

export interface PaletteConfig {
  key: PaletteKey;
  label: string;
  dotHex: string;
  title: string;
  sub: string;
  dresses: PaletteDressEntry[];
}
