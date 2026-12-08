import React, { useEffect, useState } from "react";
import { Copy, Check, KeyRound } from "lucide-react";
import { marketplaceService } from "../api/services";
import type { Order } from "../types/marketplace";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    marketplaceService.getMyOrders().then(setOrders);
  }, []);

  const copyToClipboard = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-black">My Orders & Digital Keys</h1>

      {orders.length === 0 ? (
        <div className="bg-eneba-surface p-8 rounded-xl border border-white/10 text-center text-white/60">
          You haven't purchased any keys yet.
        </div>
      ) : (
        orders.map((order) => (
          <div
            key={order.id}
            className="bg-eneba-surface border border-white/15 rounded-xl p-6 space-y-4"
          >
            <div className="flex flex-wrap justify-between items-center border-b border-white/10 pb-3 text-sm">
              <div>
                <span className="font-extrabold text-eneba-accent">
                  {order.id}
                </span>
                <span className="text-white/50 ml-3">
                  {new Date(order.createdAt).toLocaleString()}
                </span>
              </div>
              <span className="font-bold">
                Total: €{order.total.toFixed(2)}
              </span>
            </div>

            <div className="space-y-3">
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-eneba-bg p-4 rounded-lg border border-white/10 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-bold">{item.productTitle}</h3>
                    <p className="text-xs text-white/60">
                      {item.platform} • Seller: {item.sellerName}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 bg-eneba-card px-3 py-2 rounded border border-eneba-teal/40">
                    <KeyRound className="w-4 h-4 text-eneba-teal" />
                    <code className="font-mono font-bold text-sm tracking-wider text-eneba-teal">
                      {item.digitalKey}
                    </code>
                    <button
                      onClick={() => copyToClipboard(item.digitalKey)}
                      className="ml-2 text-white/70 hover:text-white"
                      title="Copy key"
                    >
                      {copiedKey === item.digitalKey ? (
                        <Check className="w-4 h-4 text-eneba-teal" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
