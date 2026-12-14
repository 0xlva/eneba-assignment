import React, { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { CreditCard, Lock } from "lucide-react";
import { useCart } from "../context/CartContext";
import { marketplaceService } from "../api/services";
import type { OrderItem } from "../types/marketplace";

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const [processing, setProcessing] = useState(false);
  const [method, setMethod] = useState<"card" | "paypal">("card");
  const [delivered, setDelivered] = useState<OrderItem[] | null>(null);
  const [error, setError] = useState("");
  const [, setSearchParams] = useSearchParams();

  // "delivered" is checked so that clearing the cart doesn't redirect.
  if (!delivered && items.length === 0) return <Navigate to="/cart" replace />;

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    setError("");
    try {
      const order = await marketplaceService.createOrder(items);
      setDelivered(order.items);
      clearCart();
      // Tells the header to show step 3.
      setSearchParams({ step: "delivery" }, { replace: true });
    } catch {
      setError("Payment failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  const methodClass = (value: "card" | "paypal") =>
    `p-3 rounded-lg border text-left font-bold text-sm flex items-center gap-2 cursor-pointer ${
      method === value
        ? "border-eneba-accent bg-eneba-card"
        : "border-white/15 bg-eneba-bg"
    }`;

  const inputClass =
    "w-full bg-eneba-bg border border-white/20 rounded px-3 py-2 text-sm";

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="bg-eneba-surface border border-white/15 rounded-xl p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h1 className="text-2xl font-black">
            {delivered ? "Raktai" : "Netikras mokėjimas"}
          </h1>
        </div>

        {delivered ? (
          <div className="space-y-4">
            <ul className="space-y-2">
              {delivered.map((item, i) => (
                <li
                  key={`${item.productId}-${i}`}
                  className="bg-eneba-bg border border-white/10 rounded-lg p-3"
                >
                  <p className="text-sm font-bold">
                    {item.productTitle} ({item.platform})
                  </p>
                  <code className="text-eneba-accent break-all">
                    {item.digitalKey}
                  </code>
                </li>
              ))}
            </ul>
            <Link
              to="/orders"
              className="block text-center bg-eneba-accent text-eneba-bg font-extrabold py-3 rounded-md"
            >
              Eiti į mano užsakymus
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePay} className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMethod("card")}
                className={methodClass("card")}
              >
                <CreditCard className="w-4 h-4 text-eneba-accent" /> Banko
                mokėjimas
              </button>
              <button
                type="button"
                onClick={() => setMethod("paypal")}
                className={methodClass("paypal")}
              >
                PayPal
              </button>
            </div>

            {method === "card" && (
              <div className="space-y-3 bg-eneba-bg/60 p-4 rounded-lg border border-white/10">
                <input
                  aria-label="Card number"
                  defaultValue="4242 •••• •••• 4242"
                  className={inputClass}
                  required
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    aria-label="Expiry date"
                    defaultValue="12/28"
                    className={inputClass}
                    required
                  />
                  <input
                    aria-label="CVC"
                    defaultValue="123"
                    className={inputClass}
                    required
                  />
                </div>
              </div>
            )}

            <div className="flex justify-between items-center pt-2 text-lg font-black">
              <span>Suma mokėjimui</span>
              <span className="text-eneba-accent">
                €{totalPrice.toFixed(2)}
              </span>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={processing}
              className="w-full bg-eneba-accent hover:bg-eneba-accent-hover disabled:opacity-50 text-eneba-bg font-extrabold py-3.5 rounded-md flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              {processing
                ? "Generating Digital Keys..."
                : `Sumokėti ${totalPrice.toFixed(2)}€`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
