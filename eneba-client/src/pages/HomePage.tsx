import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { marketplaceService } from "../api/services";
import type { HomepageBlock, Product } from "../types/marketplace";
import { ProductCard } from "../components/product/ProductCard";
import CategoryIconsStrip from "../components/home/CategoryIconsStrip";

export default function HomePage() {
  const [blocks, setBlocks] = useState<HomepageBlock[]>([]);
  const [productsMap, setProductsMap] = useState<Record<string, Product>>({});
  const [loading, setLoading] = useState(true);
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
    <div className="space-y-10 pb-10">
      {blocks.map((block) => {
        if (block.type === "hero_banner") {
          const verticalBanners = [
            {
              id: "promo-1",
              eyebrow: "eneba",
              title: "MEGA ŽAIDIMAS",
              subtitle: "PS5, Switch 2 ir 100 € kortelės",
              to: "/store?q=Konkursas",
              gradient: "from-[#2A0866] via-[#4C119E] to-[#1D0749]",
              accentText: "text-eneba-accent",
              image:
                "https://imgproxy.eneba.games/t_DmEOWGsH0oDByt-nu1DThm-1AT0xvGfdPRt2nDlEg/c:200:400:nowe:1800:0/czM6Ly9zbGlkZXIu/ZW5lYmEuZ2FtZXMv/eFRfVTZvS256Tm9Y/bllmWVNOeTlicFBX/aEQteUFGc2VxU25h/c0xNbnFCTS5qcGc",
            },
            {
              id: "promo-2",
              eyebrow: "Surfshark × eneba",
              title: "VPN vos už €0.03!",
              subtitle: "Saugus naršymas ir žaidimai",
              to: "/store?q=Surfshark+VPN",
              gradient: "from-[#071E26] via-[#0D3542] to-[#081921]",
              accentText: "text-[#29E3B2]",
              image:
                "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80",
            },
            {
              id: "promo-3",
              eyebrow: "NAUJAS PASIŪLYMAS",
              title: "KAS 24 VAL!",
              subtitle: "Riboto laiko šventinės nuolaidos",
              to: "/store?maxPrice=25",
              gradient: "from-[#4A0D1C] via-[#7A162E] to-[#260710]",
              accentText: "text-[#8CE62E]",
              image:
                "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80",
            },
          ];

          return (
            <React.Fragment key={block.id}>
              <section
                key={block.id}
                className="w-full max-w-[1920px] lg:aspect-[1920/350] mx-auto overflow-hidden border-b border-white/15 bg-[#12052E]"
              >
                {/* 12-col split: 8 cols main banner on left + 4 cols (3 vertical strips) on right */}
                <div className="w-full h-full grid grid-cols-4 lg:grid-cols-12">
                  {/* 1. Main Wide Banner (Left ~67–70%) */}
                  <div className="col-span-1 lg:col-span-8 h-full relative border-r border-white/15 min-h-[220px] md:min-h-[300px] lg:min-h-0">
                    {block.bannerImage && (
                      <img
                        src={block.bannerImage}
                        alt={block.title}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    )}
                  </div>

                  {/* 2–4. Three Tall Vertical Promo Panels Side-by-Side (Right ~30–33%) */}
                  <div className="col-span-3 lg:col-span-4 h-full grid grid-cols-3 divide-x divide-white/15 min-h-[220px] md:min-h-[300px] lg:min-h-0">
                    {verticalBanners.map((panel) => (
                      <Link
                        key={panel.id}
                        to={panel.to}
                        className={`group relative h-full overflow-hidden bg-gradient-to-b ${panel.gradient}`}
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
                  {items.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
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
