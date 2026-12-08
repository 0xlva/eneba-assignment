import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { marketplaceService } from "../api/services";
import type { Product } from "../types/marketplace";
import { ProductCard } from "../components/product/ProductCard";

export default function StorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const q = searchParams.get("q") || "";
  const platform = searchParams.get("platform") || "ALL";
  const region = searchParams.get("region") || "ALL";
  const maxPrice = Number(searchParams.get("maxPrice")) || 100;
  const sort = searchParams.get("sort") || "featured";

  useEffect(() => {
    setLoading(true);
    marketplaceService
      .getProducts({ search: q, platform, region, maxPrice, sort })
      .then((data) => {
        setProducts(data);
        setLoading(false);
      });
  }, [q, platform, region, maxPrice, sort]);

  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === "ALL") next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  };

  return (
    <div className="flex flex-col md:flex-row gap-6">
      {/* Sidebar Filters */}
      <aside className="w-full md:w-64 shrink-0 bg-eneba-surface p-5 rounded-lg border border-white/10 space-y-6 h-fit">
        <div>
          <label className="block text-xs font-bold uppercase text-white/60 mb-2">
            Platform
          </label>
          <select
            value={platform}
            onChange={(e) => updateFilter("platform", e.target.value)}
            className="w-full bg-eneba-bg border border-white/20 rounded px-3 py-2 text-sm"
          >
            <option value="ALL">All Platforms</option>
            <option value="Steam">Steam</option>
            <option value="Epic Games">Epic Games</option>
            <option value="PlayStation">PlayStation</option>
            <option value="Xbox">Xbox</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-white/60 mb-2">
            Region
          </label>
          <select
            value={region}
            onChange={(e) => updateFilter("region", e.target.value)}
            className="w-full bg-eneba-bg border border-white/20 rounded px-3 py-2 text-sm"
          >
            <option value="ALL">All Regions</option>
            <option value="GLOBAL">Global</option>
            <option value="EUROPE">Europe</option>
            <option value="NORTH AMERICA">North America</option>
          </select>
        </div>

        <div>
          <div className="flex justify-between text-xs font-bold uppercase text-white/60 mb-2">
            <span>Max Price</span>
            <span className="text-eneba-accent">€{maxPrice}</span>
          </div>
          <input
            type="range"
            min={5}
            max={100}
            step={5}
            value={maxPrice}
            onChange={(e) => updateFilter("maxPrice", e.target.value)}
            className="w-full accent-eneba-accent"
          />
        </div>
      </aside>

      {/* Catalog Grid */}
      <div className="flex-1 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-eneba-surface px-4 py-3 rounded-lg border border-white/10">
          <p className="text-sm text-white/80">
            {q ? (
              <>
                Results for <span className="font-bold text-white">"{q}"</span>{" "}
                ({products.length})
              </>
            ) : (
              <>Showing {products.length} products</>
            )}
          </p>

          <select
            value={sort}
            onChange={(e) => updateFilter("sort", e.target.value)}
            className="bg-eneba-bg border border-white/20 rounded px-3 py-1.5 text-sm"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        {loading ? (
          <div className="py-12 text-center text-white/60">
            Searching catalog...
          </div>
        ) : products.length === 0 ? (
          <div className="py-12 text-center bg-eneba-surface rounded-lg border border-white/10">
            <p className="font-bold">No products matched your filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
