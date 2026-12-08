import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CreditCard, Lock } from "lucide-react";
import { useCart } from "../context/CartContext";
import { marketplaceService } from "../api/services";

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const [processing, setProcessing] = useState(false);
  const [method, setMethod] = useState<"card" | "paypal">("card");
  const navigate = useNavigate();

  if (items.length === 0) {
    navigate("/cart");
    return null;
  }

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    await marketplaceService.createOrder(items);
    clearCart();
    setProcessing(false);
    navigate("/orders");
  };

  return (
    <div className="max-w-2xl mx-auto bg-eneba-surface border border-white/15 rounded-xl p-8 space-y-6">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <h1 className="text-2xl font-black">Simulated Payment</h1>
        <span className="text-xs bg-eneba-teal/20 text-eneba-teal font-bold px-2.5 py-1 rounded">
          TEST MODE — NO REAL MONEY
        </span>
      </div>

      <form onSubmit={handlePay} className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setMethod("card")}
            className={`p-3 rounded-lg border text-left font-bold text-sm flex items-center gap-2 ${
              method === "card"
                ? "border-eneba-accent bg-eneba-card"
                : "border-white/15 bg-eneba-bg"
            }`}
          >
            <CreditCard className="w-4 h-4 text-eneba-accent" /> Credit / Debit
            Card
          </button>
          <button
            type="button"
            onClick={() => setMethod("paypal")}
            className={`p-3 rounded-lg border text-left font-bold text-sm ${
              method === "paypal"
                ? "border-eneba-accent bg-eneba-card"
                : "border-white/15 bg-eneba-bg"
            }`}
          >
            PayPal Sandbox
          </button>
        </div>

        {method === "card" && (
          <div className="space-y-3 bg-eneba-bg/60 p-4 rounded-lg border border-white/10">
            <input
              type="text"
              defaultValue="4242 •••• •••• 4242"
              className="w-full bg-eneba-bg border border-white/20 rounded px-3 py-2 text-sm"
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                defaultValue="12/28"
                className="bg-eneba-bg border border-white/20 rounded px-3 py-2 text-sm"
                required
              />
              <input
                type="text"
                defaultValue="123"
                className="bg-eneba-bg border border-white/20 rounded px-3 py-2 text-sm"
                required
              />
            </div>
          </div>
        )}

        <div className="flex justify-between items-center pt-2 text-lg font-black">
          <span>Amount to Pay</span>
          <span className="text-eneba-accent">€{totalPrice.toFixed(2)}</span>
        </div>

        <button
          type="submit"
          disabled={processing}
          className="w-full bg-eneba-accent hover:bg-eneba-accent-hover disabled:opacity-50 text-eneba-bg font-extrabold py-3.5 rounded-md flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <Lock className="w-4 h-4" />
          {processing
            ? "Generating Digital Keys..."
            : `Pay €${totalPrice.toFixed(2)} & Reveal Keys`}
        </button>
      </form>
    </div>
  );
}
