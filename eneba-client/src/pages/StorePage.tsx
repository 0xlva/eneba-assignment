import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { marketplaceService } from "../api/services";
import type { Product } from "../types/marketplace";
import { ProductCard } from "../components/product/ProductCard";
import { FilterSidebar } from "../components/store/FilterSidebar";
import type { Option } from "../components/store/FilterSidebar";

const PRODUCT_TYPES = ["Game Key", "DLC", "Gift Card"];

function countBy(
  values: string[],
  items: Product[],
  get: (p: Product) => string | undefined,
): Option[] {
  return values.map((value) => ({
    value,
    count: items.filter((p) => get(p) === value).length,
  }));
}

export default function StorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const q = searchParams.get("q") || "";
  const region = searchParams.get("region") || "ALL";
  const sort = searchParams.get("sort") || "featured";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const selectedTypes = searchParams.getAll("type");
  const selectedPlatforms = searchParams.getAll("platform");

  // Platform, type and price are filtered below so the counts can be computed.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    marketplaceService
      .getProducts({
        search: q,
        platform: "ALL",
        region,
        maxPrice: Number.MAX_SAFE_INTEGER,
        sort,
      })
      .then((data) => {
        if (!cancelled) setAllProducts(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [q, region, sort]);

  const inPrice = allProducts.filter((p) => {
    const lowest = Math.min(...p.offers.map((o) => o.price));
    return (
      (!minPrice || lowest >= Number(minPrice)) &&
      (!maxPrice || lowest <= Number(maxPrice))
    );
  });
  const typeMatch = (p: Product) =>
    !selectedTypes.length || selectedTypes.includes(p.type);
  const platformMatch = (p: Product) =>
    !selectedPlatforms.length || selectedPlatforms.includes(p.platform);

  const products = inPrice.filter((p) => typeMatch(p) && platformMatch(p));

  // Each group's counts ignore its own selection, so other options stay usable.
  const types = countBy(
    PRODUCT_TYPES,
    inPrice.filter(platformMatch),
    (p) => p.type,
  );
  const platformNames = Array.from(
    new Set([...allProducts.map((p) => p.platform), ...selectedPlatforms]),
  );
  const platforms = countBy(
    platformNames,
    inPrice.filter(typeMatch),
    (p) => p.platform,
  ).sort((a, b) => b.count - a.count);

  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === "ALL") next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  };

  const toggleFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    const current = next.getAll(key);
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    next.delete(key);
    updated.forEach((v) => next.append(key, v));
    setSearchParams(next);
  };

  return (
    <div className="flex flex-col md:flex-row gap-6">
      <FilterSidebar
        minPrice={minPrice}
        maxPrice={maxPrice}
        region={region}
        types={types}
        selectedTypes={selectedTypes}
        platforms={platforms}
        selectedPlatforms={selectedPlatforms}
        onChange={updateFilter}
        onToggle={toggleFilter}
      />

      {/* Catalog Grid */}
      <div className="flex-1 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm bg-[#4618a8] px-3 py-4 text-white">
          <p className="text-sm">
            Paieškos rezultatai:{" "}
            <span className="font-bold">{products.length}</span>
          </p>

          <label className="flex items-center gap-2 font-bold">
            <svg
              viewBox="0 0 20 20"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M5 3v14M2 14l3 3 3-3M10 4h9M10 8h7M10 12h5M10 16h3" />
            </svg>
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => updateFilter("sort", e.target.value)}
              className="cursor-pointer appearance-none bg-transparent text-sm font-bold [field-sizing:content] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ffd814] [&>option]:bg-[#4618a8]"
            >
              <option value="featured">Populiariausi</option>
              <option value="price_asc">
                Kaina: nuo žemiausios iki aukščiausios
              </option>
              <option value="price_desc">
                Kaina: nuo aukščiausios iki žemiausios
              </option>
            </select>
            <svg
              viewBox="0 0 12 8"
              className="pointer-events-none h-2 w-3"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M1 1l5 5 5-5" />
            </svg>
          </label>
        </div>

        {loading ? (
          <div className="py-12 text-center text-white/60">Ieškoma...</div>
        ) : products.length === 0 ? (
          <div className="py-12 text-center bg-eneba-surface rounded-lg border border-white/10">
            <p className="font-bold">Tokio produkto nėra.</p>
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
