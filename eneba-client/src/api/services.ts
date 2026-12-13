import Fuse from "fuse.js";
import { apiRequest } from "./client";
import type { HomepageBlock, Order, Product } from "../types/marketplace";

const MOCK_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    slug: "elden-ring-steam-key-global",
    title: "ELDEN RING",
    platform: "Steam",
    region: "GLOBAL",
    type: "Game Key",
    coverImage:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80",
    description:
      "Rise, Tarnished, and be guided by grace to brandish the power of the Elden Ring.",
    releaseDate: "2022-02-25",
    publisher: "Bandai Namco Entertainment",
    offers: [
      {
        id: "off-1",
        sellerName: "KeyVault_EU",
        sellerRating: 99.8,
        salesCount: 14200,
        price: 34.99,
        originalPrice: 59.99,
        isFeatured: true,
      },
      {
        id: "off-2",
        sellerName: "PixelDeals",
        sellerRating: 98.5,
        salesCount: 4310,
        price: 36.2,
        originalPrice: 59.99,
      },
    ],
  },
  {
    id: "prod-2",
    slug: "cyberpunk-2077-phantom-liberty-pc",
    title:
      "Cyberpunk 2077: Phantom Liberty sda fasd as das daf sdfa sda sdf ds gfsd ",
    platform: "Epic Games",
    region: "EUROPE",
    type: "DLC",
    coverImage:
      "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&w=600&q=80",
    description:
      "Spy-thriller expansion for Cyberpunk 2077 set in the dangerous district of Dogtown.",
    releaseDate: "2023-09-26",
    publisher: "CD PROJEKT RED",
    offers: [
      {
        id: "off-3",
        sellerName: "NightCityKeys",
        sellerRating: 99.6,
        salesCount: 8900,
        price: 21.49,
        originalPrice: 29.99,
        isFeatured: true,
      },
    ],
  },
  {
    id: "prod-3",
    slug: "helldivers-2-steam-key",
    title: "HELLDIVERS 2",
    platform: "Steam",
    region: "GLOBAL",
    type: "Game Key",
    coverImage:
      "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=600&q=80",
    description:
      "The Galaxy’s Last Line of Offence. Enlist in the Helldivers and join the fight for freedom.",
    releaseDate: "2024-02-08",
    publisher: "PlayStation PC LLC",
    offers: [
      {
        id: "off-4",
        sellerName: "SuperEarthStore",
        sellerRating: 99.9,
        salesCount: 22100,
        price: 29.85,
        originalPrice: 39.99,
        isFeatured: true,
      },
      {
        id: "off-5",
        sellerName: "GamerDrop",
        sellerRating: 97.9,
        salesCount: 1950,
        price: 31.0,
        originalPrice: 39.99,
      },
    ],
  },
  {
    id: "prod-4",
    slug: "helldivers-2-steam-key",
    title: "HELLDIVERS 2",
    platform: "Steam",
    region: "GLOBAL",
    type: "Game Key",
    coverImage:
      "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=600&q=80",
    description:
      "The Galaxy’s Last Line of Offence. Enlist in the Helldivers and join the fight for freedom.",
    releaseDate: "2024-02-08",
    publisher: "PlayStation PC LLC",
    offers: [
      {
        id: "off-4",
        sellerName: "SuperEarthStore",
        sellerRating: 99.9,
        salesCount: 22100,
        price: 29.85,
        originalPrice: 39.99,
        isFeatured: true,
      },
      {
        id: "off-5",
        sellerName: "GamerDrop",
        sellerRating: 97.9,
        salesCount: 1950,
        price: 31.0,
        originalPrice: 39.99,
      },
    ],
  },
  {
    id: "prod-5",
    slug: "helldivers-2-steam-key",
    title: "HELLDIVERS 2",
    platform: "Steam",
    region: "GLOBAL",
    type: "Game Key",
    coverImage:
      "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=600&q=80",
    description:
      "The Galaxy’s Last Line of Offence. Enlist in the Helldivers and join the fight for freedom.",
    releaseDate: "2024-02-08",
    publisher: "PlayStation PC LLC",
    offers: [
      {
        id: "off-4",
        sellerName: "SuperEarthStore",
        sellerRating: 99.9,
        salesCount: 22100,
        price: 29.85,
        originalPrice: 39.99,
        isFeatured: true,
      },
      {
        id: "off-5",
        sellerName: "GamerDrop",
        sellerRating: 97.9,
        salesCount: 1950,
        price: 31.0,
        originalPrice: 39.99,
      },
    ],
  },
];

const MOCK_HOMEPAGE_BLOCKS: HomepageBlock[] = [
  {
    id: "blk-hero",
    type: "hero_banner",
    title: "Weekend Flash Deals — Up to 80% Off",
    subtitle: "Instant digital delivery. Trusted global sellers.",
    bannerImage:
      "https://xboxwire.thesourcemediaassets.com/sites/2/2025/12/TGA_KEY_ART_Logo_NODate-JPG-4570162e8af0336f58ae-scaled.jpg",
    ctaLink: "/store",
  },
  {
    id: "blk-bestsellers",
    type: "product_carousel",
    title: "Best Sellers",
    subtitle: "Most popular keys right now",
    productIds: ["prod-1", "prod-3", "prod-2", "prod-2", "prod-2"],
  },

  {
    id: "blk-bestsellers2",
    type: "product_carousel",
    title: "aaa",
    subtitle: "Most popular keys right now",
    productIds: ["prod-1", "prod-3", "prod-2"],
  },
];

export const marketplaceService = {
  getHomepageBlocks: () =>
    apiRequest<HomepageBlock[]>("/homepage/blocks", () => MOCK_HOMEPAGE_BLOCKS),

  getProducts: (params?: {
    search?: string;
    platform?: string;
    region?: string;
    maxPrice?: number;
    sort?: string;
    type?: string;
  }) =>
    apiRequest<Product[]>("/products", () => {
      let results = [...MOCK_PRODUCTS];

      if (params?.search?.trim()) {
        const fuse = new Fuse(results, {
          keys: ["title", "platform", "publisher"],
          threshold: 0.4,
        });
        results = fuse.search(params.search).map((r) => r.item);
      }
      if (params?.platform && params.platform !== "ALL") {
        results = results.filter((p) => p.platform === params.platform);
      }
      if (params?.region && params.region !== "ALL") {
        results = results.filter((p) => p.region === params.region);
      }
      if (params?.maxPrice) {
        results = results.filter(
          (p) => Math.min(...p.offers.map((o) => o.price)) <= params.maxPrice!,
        );
      }
      if (params?.sort === "price_asc") {
        results.sort((a, b) => a.offers[0].price - b.offers[0].price);
      } else if (params?.sort === "price_desc") {
        results.sort((a, b) => b.offers[0].price - a.offers[0].price);
      }
      if (params?.type && params.type !== "ALL") {
        results = results.filter((p) => p.type === params.type);
      }
      return results;
    }),

  getProductBySlug: (slug: string) =>
    apiRequest<Product | undefined>(`/products/${slug}`, () =>
      MOCK_PRODUCTS.find((p) => p.slug === slug),
    ),

  createOrder: (
    items: {
      product: Product;
      offer: { sellerName: string; price: number };
      quantity: number;
    }[],
  ) =>
    apiRequest<Order>(
      "/orders",
      () => {
        const generateKey = () =>
          Array.from({ length: 3 }, () =>
            Math.random().toString(36).substring(2, 7).toUpperCase(),
          ).join("-");

        const orderItems = items.flatMap((entry) =>
          Array.from({ length: entry.quantity }, () => ({
            productId: entry.product.id,
            productTitle: entry.product.title,
            platform: entry.product.platform,
            sellerName: entry.offer.sellerName,
            pricePaid: entry.offer.price,
            digitalKey: generateKey(),
          })),
        );

        const newOrder: Order = {
          id: `ORD-${Date.now().toString().slice(-6)}`,
          createdAt: new Date().toISOString(),
          total: orderItems.reduce((sum, i) => sum + i.pricePaid, 0),
          status: "COMPLETED",
          items: orderItems,
        };

        const existing: Order[] = JSON.parse(
          localStorage.getItem("eneba_mock_orders") || "[]",
        );
        localStorage.setItem(
          "eneba_mock_orders",
          JSON.stringify([newOrder, ...existing]),
        );
        return newOrder;
      },
      { method: "POST", body: JSON.stringify({ items }) },
    ),

  getMyOrders: () =>
    apiRequest<Order[]>("/orders/me", () =>
      JSON.parse(localStorage.getItem("eneba_mock_orders") || "[]"),
    ),
};
