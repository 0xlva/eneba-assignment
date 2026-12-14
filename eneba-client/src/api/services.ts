import { apiRequest, setAuthToken } from "./client";
import type { HomepageBlock, Order, Product } from "../types/marketplace";

export type User = { id: number; username: string; email: string };
type Session = { token: string; user: User };

async function startSession(path: string, body: object): Promise<Session> {
  const session = await apiRequest<Session>(path, {
    method: "POST",
    body: JSON.stringify(body),
  });
  setAuthToken(session.token);
  return session;
}

export const authService = {
  login: (email: string, password: string) =>
    startSession("/auth/login", { email, password }),
  register: (username: string, email: string, password: string) =>
    startSession("/auth/register", { username, email, password }),
  me: () => apiRequest<User>("/auth/me"),
  logout: () => setAuthToken(null),
};

export const marketplaceService = {
  getHomepageBlocks: () => apiRequest<HomepageBlock[]>("/homepage/blocks"),

  getProducts: (params?: {
    search?: string;
    platform?: string;
    region?: string;
    maxPrice?: number;
    sort?: string;
    type?: string;
  }) => {
    const query = new URLSearchParams();
    Object.entries(params ?? {}).forEach(([key, value]) => {
      if (value) query.set(key, String(value));
    });
    return apiRequest<Product[]>(`/products?${query}`);
  },

  getProductBySlug: (slug: string) =>
    apiRequest<Product>(`/products/${encodeURIComponent(slug)}`),

  // Only ids and quantities are sent; the server decides the price.
  createOrder: (
    items: { product: Product; offer: { id: string }; quantity: number }[],
  ) =>
    apiRequest<Order>("/orders", {
      method: "POST",
      body: JSON.stringify({
        items: items.map(({ product, offer, quantity }) => ({
          productId: product.id,
          offerId: offer.id,
          quantity,
        })),
      }),
    }),

  getMyOrders: () => apiRequest<Order[]>("/orders/me"),
};
