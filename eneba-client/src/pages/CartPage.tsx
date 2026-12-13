import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Heart,
  Minus,
  Plus,
  TicketPercent,
  Trash2,
} from "lucide-react";
import { useCart } from "../context/CartContext";

// Set this to your real fee
const SERVICE_FEE = 0;
const EMAIL_KEY = "checkoutEmail";

const formatPrice = (value: number) =>
  `${value.toFixed(2).replace(".", ",")} €`;

const readSavedEmail = () => {
  try {
    return localStorage.getItem(EMAIL_KEY) ?? "";
  } catch {
    return "";
  }
};

export default function CartPage() {
  const cart = useCart();
  const { items, addItem, removeItem, totalPrice } = cart;
  // Needed for the minus button, see the CartContext note
  const { decreaseItem } = cart as typeof cart & {
    decreaseItem?: (offerId: string) => void;
  };
  const navigate = useNavigate();
  const [email, setEmail] = useState(readSavedEmail);
  const [remember, setRemember] = useState(() => readSavedEmail() !== "");
  const [reviewInvite, setReviewInvite] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [code, setCode] = useState("");
  const [codeMessage, setCodeMessage] = useState("");
  const [liked, setLiked] = useState<string[]>([]);

  if (items.length === 0) {
    return (
      <div className="bg-[#361183] p-12 text-center space-y-4">
        <h1 className="text-2xl font-black">Your cart is empty</h1>
        <p className="text-white/60 text-sm">
          Browse the store to find deals on digital keys.
        </p>
        <Link
          to="/store"
          className="inline-block bg-yellow-400 text-black font-bold px-6 py-2.5"
        >
          Go to Store
        </Link>
      </div>
    );
  }

  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = totalPrice + SERVICE_FEE;
  const cashbackFor = (offer: object, price: number) =>
    (price * ((offer as { cashbackPercent?: number }).cashbackPercent ?? 0)) /
    100;
  const cashback = items.reduce(
    (sum, { offer, quantity }) =>
      sum + cashbackFor(offer, offer.price) * quantity,
    0,
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (remember) localStorage.setItem(EMAIL_KEY, email);
      else localStorage.removeItem(EMAIL_KEY);
    } catch {
      // storage unavailable
    }
    navigate("/checkout", { state: { email, reviewInvite, marketing } });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_355px] gap-5 items-start">
      <section className="bg-[#361183] p-5 space-y-2.5">
        <h1 className="text-lg font-black mb-4">My cart</h1>
        {items.map(({ product, offer, quantity }) => {
          const isLiked = liked.includes(String(offer.id));
          const back = cashbackFor(offer, offer.price) * quantity;
          return (
            <article
              key={offer.id}
              className="bg-[#311075] flex gap-4 sm:gap-5 pr-4"
            >
              <img
                src={product.coverImage}
                alt={product.title}
                className="w-[90px] h-32 object-cover shrink-0"
              />
              <div className="flex-1 min-w-0 py-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold">
                    Sold by {offer.sellerName}
                  </p>
                  <div className="flex items-center text-white/60">
                    <button
                      type="button"
                      aria-label="Add to wishlist"
                      aria-pressed={isLiked}
                      onClick={() =>
                        setLiked((ids) =>
                          isLiked
                            ? ids.filter((id) => id !== String(offer.id))
                            : [...ids, String(offer.id)],
                        )
                      }
                      className="px-3 border-r border-white/20 cursor-pointer hover:text-white"
                    >
                      <Heart
                        className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`}
                      />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${product.title}`}
                      onClick={() => removeItem(offer.id)}
                      className="pl-3 cursor-pointer hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <h2 className="text-sm font-bold">
                  {product.title} ({product.platform}) {product.region}
                </h2>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-white/60">Digital product</span>
                  <div className="flex items-center gap-5 ml-auto">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      disabled={!decreaseItem || quantity <= 1}
                      onClick={() => decreaseItem?.(offer.id)}
                      className="cursor-pointer disabled:opacity-30 disabled:cursor-default"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-sm">{quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => addItem(product, offer)}
                      className="cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <span className="w-20 text-right text-sm font-black">
                      {formatPrice(offer.price * quantity)}
                    </span>
                  </div>
                </div>
                {back > 0 && (
                  <p className="text-xs text-lime-400">
                    cashback: {formatPrice(back)}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </section>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-[#361183] p-5 space-y-4">
          <h2 className="font-black">Where should we deliver your order?</h2>
          <label className="block text-xs">
            Email <span className="text-white/50">*</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full bg-[#2b0d68] px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-yellow-400"
            />
          </label>
          <label className="flex items-center gap-2.5 text-xs text-white/60">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="w-5 h-5 accent-yellow-400"
            />
            Remember me
          </label>
        </div>

        <div className="bg-[#361183] divide-y divide-white/10">
          <div className="p-7 pb-4 space-y-3">
            <h2 className="font-black">Summary</h2>
            <button
              type="submit"
              className="w-full bg-yellow-400 hover:bg-yellow-300 text-black text-sm font-bold py-2 cursor-pointer"
            >
              Proceed to payment
            </button>
            <dl className="text-xs space-y-1.5">
              <div className="flex justify-between">
                <dt>
                  {count} {count === 1 ? "item" : "items"}
                </dt>
                <dd className="font-bold">{formatPrice(totalPrice)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Service fee</dt>
                <dd className="font-bold">{formatPrice(SERVICE_FEE)}</dd>
              </div>
            </dl>
          </div>

          <div className="px-7 py-4 space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-sm font-bold">Total:</span>
              <div className="text-right">
                <div className="text-3xl font-black">{formatPrice(total)}</div>
                {cashback > 0 && (
                  <div className="text-sm font-bold text-lime-400">
                    cashback: {formatPrice(cashback)}
                  </div>
                )}
              </div>
            </div>
            {[
              {
                checked: reviewInvite,
                set: setReviewInvite,
                label:
                  "I agree to receive an email inviting me to review the service",
              },
              {
                checked: marketing,
                set: setMarketing,
                label: "I want to receive personal offers on the best games",
              },
            ].map(({ checked, set, label }) => (
              <label
                key={label}
                className="flex items-start gap-3 text-xs text-white/60"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => set(e.target.checked)}
                  className="w-5 h-5 shrink-0 accent-yellow-400"
                />
                {label}
              </label>
            ))}
            <p className="text-xs text-white/60">
              You can unsubscribe at any time. See our{" "}
              <a href="#" className="text-yellow-400">
                privacy notice
              </a>
              .
            </p>
          </div>

          <div className="px-7 py-5">
            <button
              type="button"
              aria-expanded={showCode}
              onClick={() => setShowCode((v) => !v)}
              className="w-full flex items-center gap-2.5 text-xs font-bold cursor-pointer"
            >
              <TicketPercent className="w-5 h-5" /> Have a discount code?
              <ChevronDown
                className={`w-4 h-4 ml-auto ${showCode ? "rotate-180" : ""}`}
              />
            </button>
            {showCode && (
              <div className="mt-3 flex gap-2">
                <input
                  aria-label="Discount code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="flex-1 min-w-0 bg-[#2b0d68] px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    setCodeMessage("Discount codes are not available yet.")
                  }
                  className="border border-white/60 px-3 text-xs font-bold cursor-pointer"
                >
                  Apply
                </button>
              </div>
            )}
            {showCode && codeMessage && (
              <p role="status" className="mt-2 text-xs text-white/60">
                {codeMessage}
              </p>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
