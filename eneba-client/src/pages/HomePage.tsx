import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { marketplaceService } from "../api/services";
import type { HomepageBlock, Product } from "../types/marketplace";
import { ProductCard } from "../components/product/ProductCard";
import CategoryIconsStrip from "../components/home/CategoryIconsStrip";

type Promo = {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  to: string;
  image: string;
  gradientFrom: string;
  gradientVia: string;
  gradientTo: string;
  accentColor: string;
};

export default function HomePage() {
  const [blocks, setBlocks] = useState<HomepageBlock[]>([]);
  const [productsMap, setProductsMap] = useState<Record<string, Product>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  let carouselIndex = 0;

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
    load().catch(() => {
      setError(true);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div className="py-20 text-center text-white/70">Kraunama...</div>;
  }

  if (error) {
    return (
      <div role="alert" className="py-20 text-center text-white/70">
        Nepavyko įkelti parduotuvės. Bandykite vėliau.
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-10">
      {blocks.map((block) => {
        if (block.type === "hero_banner") {
          const promos =
            (block as HomepageBlock & { promos?: Promo[] }).promos ?? [];

          return (
            <React.Fragment key={block.id}>
              <section
                key={block.id}
                className="w-full max-w-[1920px] lg:aspect-[1920/350] mx-auto overflow-hidden border-b border-white/15 bg-[#12052E]"
              >
                {/* 12-col split: 8 cols main banner on left + 4 cols (3 vertical strips) on right */}
                <div className="w-full h-full grid grid-cols-4 lg:grid-cols-12">
                  {/* 1. Main Wide Banner (Left ~67–70%) */}
                  <div
                    className={`${promos.length ? "col-span-1 lg:col-span-8" : "col-span-4 lg:col-span-12"} h-full relative border-r border-white/15 min-h-[220px] md:min-h-[300px] lg:min-h-0`}
                  >
                    {block.bannerImage && (
                      <img
                        src={block.bannerImage}
                        alt={block.title}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    )}
                  </div>

                  {/* 2–4. Vertical promo panels from the API (Right ~30–33%) */}
                  {promos.length > 0 && (
                    <div className="col-span-3 lg:col-span-4 h-full grid grid-cols-3 divide-x divide-white/15 min-h-[220px] md:min-h-[300px] lg:min-h-0">
                      {promos.map((panel) => (
                        <Link
                          key={panel.id}
                          to={panel.to}
                          className="group relative h-full overflow-hidden"
                          style={{
                            background: `linear-gradient(to bottom, ${panel.gradientFrom}, ${panel.gradientVia}, ${panel.gradientTo})`,
                          }}
                        >
                          {/* Background artwork */}
                          <img
                            src={panel.image}
                            alt={panel.title}
                            className="absolute inset-0 w-full h-full object-cover group-hover:brightness-75"
                          />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </section>
              <CategoryIconsStrip />
            </React.Fragment>
          );
        }

        if (block.type === "product_carousel") {
          const items = (block.productIds || [])
            .map((id) => productsMap[id])
            .filter(Boolean);

          const isEvenCarousel = carouselIndex % 2 === 1;
          carouselIndex += 1;

          const sectionBgClass = isEvenCarousel
            ? "bg-[#311178]" // Every 2nd carousel
            : ""; // 1st, 3rd, 5th... carousels

          return (
            <div key={block.id} className={`w-full py-8 ${sectionBgClass}`}>
              <section className="max-w-page mx-auto px-4 space-y-4">
                <div className="flex items-end justify-between">
                  <div className="text-[30px] font-bold">{block.title}</div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 justify-items-center gap-4">
                  {items.slice(0, 5).map((product, i) => (
                    <div
                      key={product.id}
                      className={`w-full justify-center ${
                        [
                          "flex",
                          "flex",
                          "hidden sm:flex",
                          "hidden md:flex",
                          "hidden lg:flex",
                        ][i]
                      }`}
                    >
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
                <div className="flex justify-center pt-6">
                  <Link
                    to="/store"
                    className="min-w-[194px] border border-white px-6 py-2 text-center text-sm font-bold text-white transition-colors hover:border-[#fad318] hover:text-[#fad318]"
                  >
                    Peržiūrėti viską
                  </Link>
                </div>
              </section>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
