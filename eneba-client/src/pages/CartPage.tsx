import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, ArrowRight } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function CartPage() {
  const { items, removeItem, totalPrice } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="bg-eneba-surface rounded-xl p-12 text-center border border-white/10 space-y-4">
        <h1 className="text-2xl font-black">Your cart is empty</h1>
        <p className="text-white/60 text-sm">
          Browse the store to find deals on digital keys.
        </p>
        <Link
          to="/store"
          className="inline-block bg-eneba-accent text-eneba-bg font-extrabold px-6 py-2.5 rounded-md"
        >
          Go to Store
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-3">
        <h1 className="text-2xl font-black mb-4">Shopping Cart</h1>
        {items.map(({ product, offer, quantity }) => (
          <div
            key={offer.id}
            className="bg-eneba-surface border border-white/10 rounded-lg p-4 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              <img
                src={product.coverImage}
                alt={product.title}
                className="w-14 h-20 object-cover rounded"
              />
              <div>
                <h3 className="font-bold">{product.title}</h3>
                <p className="text-xs text-white/60">
                  {product.platform} • {product.region} • Seller:{" "}
                  {offer.sellerName}
                </p>
                <p className="text-xs text-eneba-teal mt-1">Qty: {quantity}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="font-extrabold text-lg">
                €{(offer.price * quantity).toFixed(2)}
              </span>
              <button
                onClick={() => removeItem(offer.id)}
                className="text-white/50 hover:text-red-400 p-1.5 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-eneba-surface border border-white/10 rounded-lg p-6 h-fit space-y-4">
        <h2 className="text-lg font-extrabold">Summary</h2>
        <div className="flex justify-between text-sm text-white/70">
          <span>Subtotal</span>
          <span>€{totalPrice.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm text-white/70">
          <span>Service Fee</span>
          <span>€0.00</span>
        </div>
        <div className="border-t border-white/15 pt-3 flex justify-between text-xl font-black">
          <span>Total</span>
          <span className="text-eneba-accent">€{totalPrice.toFixed(2)}</span>
        </div>
        <button
          onClick={() => navigate("/checkout")}
          className="w-full bg-eneba-accent hover:bg-eneba-accent-hover text-eneba-bg font-extrabold py-3 rounded-md flex items-center justify-center gap-2 transition cursor-pointer"
        >
          Proceed to Checkout <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
