import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { marketplaceService } from "../api/services";
import type { HomepageBlock, Product } from "../types/marketplace";
import { ProductCard } from "../components/product/ProductCard";

export default function HomePage() {
  const [blocks, setBlocks] = useState<HomepageBlock[]>([]);
  const [productsMap, setProductsMap] = useState<Record<string, Product>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [fetchedBlocks, allProducts] = await Promise.all([
        marketplaceService.getHomepageBlocks(),
        marketplaceService.getProducts(),
      ]);
      const map: Record<string, Product> = {};
      allProducts.forEach((p) => (map[p.id] = p));
      setProductsMap(map);
      setBlocks(fetchedBlocks);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-white/70">
        Loading marketplace...
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {blocks.map((block) => {
        if (block.type === "hero_banner") {
          return (
            <section
              key={block.id}
              className="relative rounded-xl overflow-hidden bg-eneba-surface border border-white/15 min-h-[280px] flex items-center p-8 md:p-12"
            >
              {block.bannerImage && (
                <img
                  src={block.bannerImage}
                  alt={block.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
              )}
              <div className="relative z-10 max-w-xl space-y-4">
                <h1 className="text-3xl md:text-4xl font-black leading-tight">
                  {block.title}
                </h1>
                {block.subtitle && (
                  <p className="text-white/80 text-base">{block.subtitle}</p>
                )}
                {block.ctaLink && (
                  <Link
                    to={block.ctaLink}
                    className="inline-block bg-eneba-accent hover:bg-eneba-accent-hover text-eneba-bg font-extrabold px-6 py-3 rounded-md transition"
                  >
                    Explore Deals
                  </Link>
                )}
              </div>
            </section>
          );
        }

        if (block.type === "product_carousel") {
          const items = (block.productIds || [])
            .map((id) => productsMap[id])
            .filter(Boolean);
          return (
            <section key={block.id} className="space-y-4">
              <div className="flex items-end justify-between">
                <div>
                  <h2 className="text-2xl font-extrabold">{block.title}</h2>
                  {block.subtitle && (
                    <p className="text-sm text-white/60">{block.subtitle}</p>
                  )}
                </div>
                <Link
                  to="/store"
                  className="text-sm font-bold text-eneba-accent hover:underline"
                >
                  View all →
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          );
        }

        return null;
      })}
    </div>
  );
}
