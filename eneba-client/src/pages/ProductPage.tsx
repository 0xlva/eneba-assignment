import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Ban,
  Banknote,
  ChevronRight,
  Globe,
  Heart,
  Home,
  Info,
  Key,
  Monitor,
  Play,
  ShieldCheck,
  ShoppingCart,
  Star,
} from "lucide-react";
import { marketplaceService } from "../api/services";
import type { Product, SellerOffer } from "../types/marketplace";
import { useCart } from "../context/CartContext";

// Optional fields used by the layout. Each block hides or falls back when
// missing. Move these into types/marketplace once your API returns them.
type ProductView = Product & {
  screenshots?: string[];
  trailerUrl?: string;
  wishlistCount?: number;
  viewersCount?: number;
  regionRestricted?: boolean;
};
type OfferView = SellerOffer & { cashbackPercent?: number };

const PAYMENT_METHODS = [
  "Visa",
  "Mastercard",
  "PayPal",
  "Apple Pay",
  "Google Pay",
];
const VISIBLE_OFFERS = 2;

const formatPrice = (value: number) =>
  `${value.toFixed(2).replace(".", ",")} €`;

function InfoBlock({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4">
      <div className="shrink-0 w-9 flex justify-center pt-1">{icon}</div>
      <div>
        <h3 className="font-bold">{title}</h3>
        <div className="text-xs text-white/60 leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

function Cashback({ percent }: { percent?: number }) {
  if (!percent) return null;
  return (
    <div className="text-xs font-bold text-lime-400">+ {percent}% cashback</div>
  );
}

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState<ProductView | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    setShowAll(false);
    setWishlisted(false);
    marketplaceService
      .getProductBySlug(slug)
      .then((data) => {
        if (!cancelled) setProduct(data || null);
      })
      .catch(() => {
        if (!cancelled) setProduct(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading)
    return (
      <div className="py-20 text-center text-white/70">Loading product...</div>
    );
  if (!product)
    return <div className="py-20 text-center">Product not found.</div>;

  const offers = [...(product.offers as OfferView[])].sort(
    (a, b) => a.price - b.price,
  );
  // Best cashback wins; with no cashback data this is the cheapest offer.
  const featured = [...offers].sort(
    (a, b) => (b.cashbackPercent ?? 0) - (a.cashbackPercent ?? 0),
  )[0];
  const recommended = featured
    ? [featured, ...offers.filter((o) => o.id !== featured.id)]
    : [];
  const others = recommended.slice(1);
  const visible = showAll ? recommended : recommended.slice(0, VISIBLE_OFFERS);

  const handleBuy = (offer: SellerOffer) => {
    addItem(product, offer);
    navigate("/cart");
  };

  const showAllOffers = () => {
    setShowAll(true);
    document.getElementById("offers")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="bg-[#4618ac] text-white rounded-xl p-4 md:p-6 space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex flex-wrap items-center gap-2 text-sm text-white/60">
        <Link to="/" aria-label="Home" className="hover:text-white">
          <Home className="w-4 h-4" />
        </Link>
        {["Store", "Games", `${product.platform} games`].map((crumb) => (
          <React.Fragment key={crumb}>
            <ChevronRight className="w-3.5 h-3.5" />
            <span>{crumb}</span>
          </React.Fragment>
        ))}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="truncate max-w-48">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_350px] gap-8 items-start">
        {/* Left column */}
        <div className="space-y-6 min-w-0">
          <div className="flex flex-col md:flex-row gap-8">
            <img
              src={product.coverImage}
              alt={product.title}
              className="w-56 aspect-[3/4] object-cover rounded-md self-center md:self-start border border-black/30"
            />

            <div className="flex-1 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <span className="inline-block text-sm font-bold text-teal-300 border border-teal-300 rounded-full px-3 py-0.5">
                    {product.type}
                  </span>
                  <h1 className="text-2xl font-black">{product.title}</h1>
                </div>
                <button
                  onClick={() => setWishlisted((v) => !v)}
                  aria-label="Add to wishlist"
                  aria-pressed={wishlisted}
                  className="flex flex-col items-center gap-1 px-3 py-2 border border-white/15 rounded-b-md text-xs cursor-pointer hover:bg-white/10"
                >
                  <Heart
                    className={`w-5 h-5 ${wishlisted ? "fill-current" : ""}`}
                  />
                  {product.wishlistCount !== undefined &&
                    product.wishlistCount + (wishlisted ? 1 : 0)}
                </button>
              </div>

              {!!product.viewersCount && (
                <p className="text-xs flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-teal-300" />
                  {product.viewersCount} people are interested in this product
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <InfoBlock
                  icon={
                    product.regionRestricted ? (
                      <Ban className="w-8 h-8 text-rose-400" />
                    ) : (
                      <Globe className="w-8 h-8" />
                    )
                  }
                  title={product.region}
                >
                  {product.regionRestricted
                    ? "This key cannot be activated in your country."
                    : "Check region restrictions before buying."}
                </InfoBlock>
                <InfoBlock
                  icon={<Monitor className="w-8 h-8" />}
                  title={product.platform}
                >
                  Activate and redeem on {product.platform}
                </InfoBlock>
                <InfoBlock
                  icon={<Key className="w-8 h-8" />}
                  title="Activation key"
                >
                  This is a digital edition of the product (CD-KEY)
                  <span className="block font-bold text-teal-300">
                    Instant delivery
                  </span>
                </InfoBlock>
                <InfoBlock
                  icon={<Banknote className="w-8 h-8" />}
                  title="Refunds"
                >
                  Unviewed keys can be refunded under the seller's refund terms.
                </InfoBlock>
              </div>

              <p className="text-xs text-white/60 border-t border-white/10 pt-3">
                Works on: <span className="text-white">{product.platform}</span>
              </p>
            </div>
          </div>

          {/* Media strip */}
          {(product.trailerUrl || !!product.screenshots?.length) && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {product.trailerUrl && (
                <a
                  href={product.trailerUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Watch trailer"
                  className="relative shrink-0 w-44 h-24"
                >
                  <img
                    src={product.coverImage}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-0 m-auto w-10 h-7 rounded bg-rose-600 flex items-center justify-center">
                    <Play className="w-4 h-4 fill-current" />
                  </span>
                </a>
              )}
              {product.screenshots?.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt={`${product.title} screenshot ${i + 1}`}
                  className="shrink-0 w-44 h-24 object-cover"
                />
              ))}
            </div>
          )}

          {/* Offers */}
          <section id="offers" className="space-y-2">
            <h2 className="text-lg font-extrabold flex items-center gap-2">
              Recommended offers <Info className="w-4 h-4 text-white/60" />
            </h2>
            {visible.map((offer) => (
              <div
                key={offer.id}
                className="bg-[#311075] p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-black">
                    {offer.sellerName.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm flex items-center gap-1.5">
                      {offer.sellerName}
                      <ShieldCheck className="w-4 h-4 text-teal-300" />
                    </div>
                    <div className="text-xs text-white/70 flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                      <b>{offer.sellerRating}%</b> positive ·{" "}
                      {offer.salesCount.toLocaleString()} sales
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 ml-auto">
                  <div className="text-right">
                    <div className="text-lg font-black">
                      {formatPrice(offer.price)}
                    </div>
                    <Cashback percent={offer.cashbackPercent} />
                  </div>
                  <button
                    onClick={() => handleBuy(offer)}
                    className="border border-white/70 hover:bg-white hover:text-[#311075] font-bold text-sm px-3 py-2 rounded-sm cursor-pointer transition"
                  >
                    Buy
                  </button>
                </div>
              </div>
            ))}
            {recommended.length > VISIBLE_OFFERS && (
              <button
                onClick={() => setShowAll((v) => !v)}
                className="w-full py-2 text-sm font-bold text-yellow-300 cursor-pointer"
              >
                {showAll
                  ? "Show less"
                  : `Show all ${recommended.length} offers`}
              </button>
            )}
          </section>

          {/* About */}
          <section className="space-y-3 border-t border-white/10 pt-4">
            <h2 className="text-lg font-extrabold">About the game</h2>
            <p className="text-sm text-white/75 leading-relaxed">
              {product.description}
            </p>
            <p className="text-xs text-white/60">
              Publisher: <b className="text-white">{product.publisher}</b> ·
              Release date: <b className="text-white">{product.releaseDate}</b>
            </p>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-1.5 lg:sticky lg:top-4">
          {featured && (
            <div className="bg-[#5724cc]">
              <div className="p-5 space-y-3">
                <span className="text-xs font-bold uppercase text-yellow-300">
                  Offers
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-3xl font-black">
                    {formatPrice(featured.price)}
                  </span>
                  <span className="text-xs text-white/70 flex items-center gap-1">
                    Price is not final <Info className="w-3.5 h-3.5" />
                  </span>
                </div>
                <Cashback percent={featured.cashbackPercent} />
                <button
                  onClick={() => handleBuy(featured)}
                  className="w-full bg-white text-[#003087] font-black italic py-2 cursor-pointer"
                >
                  PayPal
                </button>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleBuy(featured)}
                    className="flex-1 bg-yellow-400 hover:bg-yellow-300 text-black font-bold py-2 cursor-pointer"
                  >
                    Buy
                  </button>
                  <button
                    onClick={() => addItem(product, featured)}
                    aria-label="Add to cart"
                    className="border border-white/70 px-4 cursor-pointer hover:bg-white/10"
                  >
                    <ShoppingCart className="w-5 h-5" />
                  </button>
                </div>
              </div>
              {others.length > 0 && (
                <button
                  onClick={showAllOffers}
                  className="w-full border-t border-white/10 py-3 text-sm text-yellow-300 cursor-pointer"
                >
                  + {others.length} more{" "}
                  {others.length === 1 ? "offer" : "offers"} from{" "}
                  {formatPrice(Math.min(...others.map((o) => o.price)))}
                </button>
              )}
            </div>
          )}

          <div className="bg-[#5724cc] p-5 space-y-3">
            <h3 className="text-sm font-bold">Secure checkout</h3>
            <p className="text-xs text-white/60">Mokėjimo būdai</p>
            <div className="flex flex-wrap gap-1.5">
              {PAYMENT_METHODS.map((method) => (
                <span
                  key={method}
                  className="bg-white text-black text-[10px] font-bold px-2 py-1.5 rounded-[2px]"
                >
                  {method}
                </span>
              ))}
            </div>
            <p className="text-xs text-white/60 border-t border-white/10 pt-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> Encrypted data protection
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
