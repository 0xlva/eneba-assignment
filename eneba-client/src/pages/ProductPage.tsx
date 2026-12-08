import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ShieldCheck, Globe, Monitor, ShoppingCart } from "lucide-react";
import { marketplaceService } from "../api/services";
import type { Product, SellerOffer } from "../types/marketplace";
import { useCart } from "../context/CartContext";

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    marketplaceService.getProductBySlug(slug).then((data) => {
      setProduct(data || null);
      setLoading(false);
    });
  }, [slug]);

  if (loading)
    return (
      <div className="py-20 text-center text-white/70">Loading product...</div>
    );
  if (!product)
    return <div className="py-20 text-center">Product not found.</div>;

  const sortedOffers = [...product.offers].sort((a, b) => a.price - b.price);
  const featuredOffer = sortedOffers[0];

  const handleBuy = (offer: SellerOffer) => {
    addItem(product, offer);
    navigate("/cart");
  };

  return (
    <div className="space-y-8">
      {/* Top Product Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 bg-eneba-surface p-6 rounded-xl border border-white/10">
        <div className="aspect-[3/4] max-h-96 mx-auto md:mx-0 rounded-lg overflow-hidden bg-black/40">
          <img
            src={product.coverImage}
            alt={product.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="md:col-span-2 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="bg-eneba-primary px-2.5 py-1 rounded flex items-center gap-1">
                <Monitor className="w-3.5 h-3.5" /> {product.platform}
              </span>
              <span className="bg-eneba-primary px-2.5 py-1 rounded flex items-center gap-1 text-eneba-teal">
                <Globe className="w-3.5 h-3.5" /> {product.region}
              </span>
              <span className="bg-white/10 px-2.5 py-1 rounded">
                {product.type}
              </span>
            </div>

            <h1 className="text-3xl font-black">{product.title}</h1>
            <p className="text-sm text-white/75 leading-relaxed">
              {product.description}
            </p>

            <div className="grid grid-cols-2 gap-4 pt-3 text-xs text-white/60 border-t border-white/10">
              <div>
                <span className="block text-white/40">Publisher</span>
                <span className="text-white font-semibold">
                  {product.publisher}
                </span>
              </div>
              <div>
                <span className="block text-white/40">Release Date</span>
                <span className="text-white font-semibold">
                  {product.releaseDate}
                </span>
              </div>
            </div>
          </div>

          {featuredOffer && (
            <div className="bg-eneba-bg/80 p-4 rounded-lg border border-eneba-accent/40 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs uppercase font-bold text-eneba-teal">
                  Best Offer by {featuredOffer.sellerName}
                </span>
                <div className="text-3xl font-black mt-0.5">
                  €{featuredOffer.price.toFixed(2)}
                </div>
              </div>
              <button
                onClick={() => handleBuy(featuredOffer)}
                className="bg-eneba-accent hover:bg-eneba-accent-hover text-eneba-bg font-extrabold px-6 py-3 rounded-md flex items-center gap-2 transition cursor-pointer"
              >
                <ShoppingCart className="w-5 h-5" />
                Buy Now
              </button>
            </div>
          )}
        </div>
      </div>

      {/* All Seller Offers */}
      <section className="space-y-3">
        <h2 className="text-xl font-extrabold">
          Other Offers ({sortedOffers.length})
        </h2>
        <div className="space-y-2.5">
          {sortedOffers.map((offer) => (
            <div
              key={offer.id}
              className="bg-eneba-surface hover:bg-eneba-card border border-white/10 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4 transition"
            >
              <div>
                <div className="font-bold flex items-center gap-2">
                  <span>{offer.sellerName}</span>
                  <span className="text-xs bg-eneba-teal/20 text-eneba-teal px-2 py-0.5 rounded flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> {offer.sellerRating}
                    % positive
                  </span>
                </div>
                <p className="text-xs text-white/50 mt-0.5">
                  {offer.salesCount.toLocaleString()} completed sales
                </p>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-xl font-black">
                  €{offer.price.toFixed(2)}
                </span>
                <button
                  onClick={() => handleBuy(offer)}
                  className="bg-eneba-primary hover:bg-eneba-accent hover:text-eneba-bg text-white font-bold px-4 py-2 rounded-md text-sm transition cursor-pointer"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
