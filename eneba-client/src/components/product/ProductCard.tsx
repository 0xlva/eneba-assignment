import React from "react";
import { Link } from "react-router-dom";
import type { Product } from "../../types/marketplace";

export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const bestOffer = [...product.offers].sort((a, b) => a.price - b.price)[0];
  const discount =
    bestOffer?.originalPrice && bestOffer.originalPrice > bestOffer.price
      ? Math.round(
          ((bestOffer.originalPrice - bestOffer.price) /
            bestOffer.originalPrice) *
            100,
        )
      : null;

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group bg-eneba-surface hover:bg-eneba-card border border-white/10 hover:border-eneba-accent/60 rounded-lg overflow-hidden transition flex flex-col"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-black/40">
        <img
          src={product.coverImage}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        <span className="absolute top-2 left-2 bg-black/75 backdrop-blur-xs text-[11px] font-bold uppercase px-2 py-0.5 rounded">
          {product.platform}
        </span>
        {discount && (
          <span className="absolute top-2 right-2 bg-eneba-teal text-black text-xs font-extrabold px-2 py-0.5 rounded">
            -{discount}%
          </span>
        )}
      </div>

      <div className="p-3.5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-sm line-clamp-2 group-hover:text-eneba-accent transition">
            {product.title}
          </h3>
          <p className="text-xs font-semibold text-eneba-teal mt-1">
            {product.region}
          </p>
        </div>

        <div className="mt-4 pt-2 border-t border-white/10">
          <span className="text-[11px] text-white/60 block">From</span>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold text-white">
              €{bestOffer?.price.toFixed(2)}
            </span>
            {bestOffer?.originalPrice && (
              <span className="text-xs text-white/40 line-through">
                €{bestOffer.originalPrice.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};
