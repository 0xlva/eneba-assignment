import React from "react";
import { Link } from "react-router-dom";
import type { Product } from "../../types/marketplace";
import { WishlistBadge } from "../../components/icons";
import { useFavourites } from "../../hooks/useFavourites";
import { useCart } from "../../context/CartContext";

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
}) => {
  const bestOffer = [...product.offers].sort((a, b) => a.price - b.price)[0];
  // Assumes an optional `cashback?: number` field on Offer (add it to your types).
  const cashback = (bestOffer as { cashback?: number } | undefined)?.cashback;
  const { isFavourite, toggle } = useFavourites();
  const favorite = isFavourite(product.id);
  const { addItem } = useCart();

  const handleAddToCart = () => {
    if (onAddToCart) onAddToCart(product);
    else if (bestOffer) addItem(product, bestOffer);
  };

  return (
    // Fixed-size card. The cover fills it from behind; the lower block (strip +
    // info + buttons) is pushed down by the height of the button panel (h-28 =
    // 7rem) so the buttons sit hidden below the edge. On hover it slides up.
    <div className="group relative aspect-[224/457.8] w-full max-w-[224px] overflow-hidden border border-[#4be3c5] bg-[#1f0f52] text-white">
      {/* Cover (behind everything) */}
      <Link
        to={`/product/${product.slug}`}
        tabIndex={-1}
        className="absolute inset-0 bg-black/60"
      >
        <img
          src={product.coverImage}
          alt={product.title}
          className="w-full h-full object-cover"
        />
      </Link>

      {/* Favorite (hover only) */}
      <button
        type="button"
        aria-label={
          favorite ? "Pašalinti iš mėgstamiausių" : "Pridėti prie mėgstamiausių"
        }
        aria-pressed={favorite}
        onClick={() => toggle(product.id)}
        className={`absolute right-2 cursor-pointer transition ${
          favorite
            ? "opacity-100"
            : "opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
        }`}
      >
        <WishlistBadge className="block w-10" saved={favorite} />
      </button>

      {/* Sliding lower block */}
      <div className="absolute inset-x-0 bottom-0 translate-y-28 group-hover:translate-y-0 group-hover:translate-y-0 [@media(hover:none)]:translate-y-0 transition-transform duration-300 ease-out">
        {cashback !== undefined && (
          <span className="absolute left-0 bottom-full flex items-center gap-1.5 bg-[#5ee6c8] text-[#1a1a2e] text-xs font-extrabold uppercase px-2.5 py-1.5">
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7" />
              <path d="M3 4v5h5" />
              <circle cx="12" cy="12" r="2.5" />
            </svg>
            Grįžta
          </span>
        )}

        {/* Platform strip */}
        <div className="flex items-center h-[24px] justify-center gap-2 bg-white/70 backdrop-blur-md py-[2px] text-[11px] font-bold tracking-wide dark:bg-black/70">
          {product.platform}
        </div>

        {/* Info */}
        <div className="-mt-px px-4 pt-4 pb-3 bg-[#1f0f52] h-[8.5rem] border-t-[0px] border-[#1f0f52]">
          <div className="max-h-[50px]">
            <Link to={`/product/${product.slug}`} title={product.title}>
              <h3 className="overflow-hidden font-[800] text-[12px] leading-snug h-[36px]">
                {product.title}
              </h3>
            </Link>
            <p className="mt-2 text-[12px] font-[800] uppercase tracking-wide text-[#23c299]">
              {product.region}
            </p>
          </div>

          <div className="mt-3">
            <span className="block text-xs font-semibold text-white/60">
              Nuo
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[26px] leading-tight font-extrabold">
                {bestOffer?.price.toFixed(2)}€
              </span>
              <span
                className="inline-flex items-center justify-center w-4 h-4 rounded-full border border-white/50 text-[10px] font-bold text-white/60"
                title="Kainos informacija"
              >
                i
              </span>
            </div>
            <p className="mt-0.5 h-4 text-xs font-bold text-[#7dff3b]">
              {cashback !== undefined && <>Cashback: €{cashback.toFixed(2)}</>}
            </p>
          </div>
        </div>

        {/* Action buttons (revealed on hover) */}
        <div className="h-28 flex flex-col gap-2 px-4 pt-2 bg-[#1f0f52]">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!bestOffer}
            className="h-11 w-full bg-[#fad318] hover:bg-[#f0a613] text-[#1a1a2e] text-sm font-extrabold transition cursor-pointer disabled:opacity-50"
          >
            Pridėti į krepšelį
          </button>
          <Link
            to={`/product/${product.slug}`}
            className="h-11 w-full flex items-center justify-center border border-white/90 hover:border-[#fad318] bg-[#1a0b45] text-sm font-extrabold transition"
          >
            Peržiūrėti pasiūlymus
          </Link>
        </div>
      </div>
    </div>
  );
};
