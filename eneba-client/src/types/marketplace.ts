export interface SellerOffer {
  id: string;
  sellerName: string;
  sellerRating: number; // e.g., 99.4
  salesCount: number;
  price: number;
  originalPrice?: number;
  isFeatured?: boolean;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  platform: "Steam" | "PlayStation" | "Xbox" | "Nintendo" | "Epic Games";
  region: "GLOBAL" | "EUROPE" | "NORTH AMERICA";
  type: "Game Key" | "DLC" | "Gift Card";
  coverImage: string;
  description: string;
  releaseDate: string;
  publisher: string;
  offers: SellerOffer[];
}

export type HomepageBlockType =
  | "hero_banner"
  | "product_carousel"
  | "promo_strip";

export interface HomepageBlock {
  id: string;
  type: HomepageBlockType;
  title: string;
  subtitle?: string;
  bannerImage?: string;
  ctaLink?: string;
  productIds?: string[];
}

export interface CartItem {
  product: Product;
  offer: SellerOffer;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  productTitle: string;
  platform: string;
  sellerName: string;
  pricePaid: number;
  digitalKey: string;
}

export interface Order {
  id: string;
  createdAt: string;
  total: number;
  status: "COMPLETED";
  items: OrderItem[];
}

export interface User {
  id: string;
  email: string;
  username: string;
}
