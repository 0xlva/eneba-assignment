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
import { useFavourites } from "../hooks/useFavourites";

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

// Lithuanian plural forms: 1 prekė, 2 prekės, 10 prekių
const itemWord = (n: number) =>
  (({ one: "prekė", few: "prekės" }) as Record<string, string>)[
    new Intl.PluralRules("lt").select(n)
  ] ?? "prekių";

const REGIONS: Record<string, string> = {
  GLOBAL: "Visas pasaulis",
  EUROPE: "Europa",
  "NORTH AMERICA": "Šiaurės Amerika",
  "UNITED KINGDOM": "Jungtinė Karalystė",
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
  const { isFavourite, toggle } = useFavourites();

  if (items.length === 0) {
    return (
      <div className="bg-[#361183] p-12 text-center space-y-4">
        <h1 className="text-2xl font-black">Krepšelis tuščias</h1>
        <p className="text-white/60 text-sm pb-[15px]">
          Parduotuvėje rasite skaitmeninių raktų pasiūlymų.
        </p>
        <Link
          to="/store"
          className="inline-block bg-yellow-400 text-black font-bold px-6 py-2.5"
        >
          Eiti į parduotuvę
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
        <h1 className="text-lg font-black mb-4">Mano krepšelis</h1>
        {items.map(({ product, offer, quantity }) => {
          const isLiked = isFavourite(String(product.id));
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
                    Parduoda {offer.sellerName}
                  </p>
                  <div className="flex items-center text-white/60">
                    <button
                      type="button"
                      aria-label={
                        isLiked
                          ? "Pašalinti iš mėgstamiausių"
                          : "Pridėti prie mėgstamiausių"
                      }
                      aria-pressed={isLiked}
                      onClick={() => toggle(String(product.id))}
                      className="px-3 border-r border-white/20 cursor-pointer hover:text-white"
                    >
                      <Heart
                        className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`}
                      />
                    </button>
                    <button
                      type="button"
                      aria-label={`Pašalinti ${product.title}`}
                      onClick={() => removeItem(offer.id)}
                      className="pl-3 cursor-pointer hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <h2 className="text-sm font-bold">
                  {product.title} ({product.platform}){" "}
                  {REGIONS[product.region] ?? product.region}
                </h2>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-white/60">Skaitmeninė prekė</span>
                  <div className="flex items-center gap-5 ml-auto">
                    <button
                      type="button"
                      aria-label="Sumažinti kiekį"
                      disabled={!decreaseItem || quantity <= 1}
                      onClick={() => decreaseItem?.(offer.id)}
                      className="cursor-pointer disabled:opacity-30 disabled:cursor-default"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-sm">{quantity}</span>
                    <button
                      type="button"
                      aria-label="Padidinti kiekį"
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
                    grįžta: {formatPrice(back)}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </section>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-[#361183] divide-y divide-white/10">
          <div className="p-7 pb-4 space-y-3">
            <h2 className="font-black">Suvestinė</h2>
            <button
              type="submit"
              className="w-full bg-yellow-400 hover:bg-yellow-300 text-black text-sm font-bold py-2 cursor-pointer"
            >
              Pereiti prie apmokėjimo
            </button>
            <dl className="text-xs space-y-1.5">
              <div className="flex justify-between">
                <dt>
                  {count} {itemWord(count)}
                </dt>
                <dd className="font-bold">{formatPrice(totalPrice)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Aptarnavimo mokestis</dt>
                <dd className="font-bold">{formatPrice(SERVICE_FEE)}</dd>
              </div>
            </dl>
          </div>

          <div className="px-7 py-4 space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-sm font-bold">Iš viso:</span>
              <div className="text-right">
                <div className="text-3xl font-black">{formatPrice(total)}</div>
                {cashback > 0 && (
                  <div className="text-sm font-bold text-lime-400">
                    grįžta: {formatPrice(cashback)}
                  </div>
                )}
              </div>
            </div>
            {[
              {
                checked: reviewInvite,
                set: setReviewInvite,
                label:
                  "Sutinku gauti el. laišką su kvietimu įvertinti paslaugą",
              },
              {
                checked: marketing,
                set: setMarketing,
                label:
                  "Noriu gauti asmeninius pasiūlymus apie geriausius žaidimus",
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
              Prenumeratos galite atsisakyti bet kada. Skaitykite{" "}
              <a href="#" className="text-yellow-400">
                privatumo pranešimą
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
              <TicketPercent className="w-5 h-5" /> Turite nuolaidos kodą?
              <ChevronDown
                className={`w-4 h-4 ml-auto ${showCode ? "rotate-180" : ""}`}
              />
            </button>
            {showCode && (
              <div className="mt-3 flex gap-2">
                <input
                  aria-label="Nuolaidos kodas"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="flex-1 min-w-0 bg-[#2b0d68] px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setCodeMessage("Nuolaidų kodai dar neveikia.")}
                  className="border border-white/60 px-3 text-xs font-bold cursor-pointer"
                >
                  Taikyti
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
