import { Fragment } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Globe } from "lucide-react";

const STEPS = ["Cart", "Payment", "Get your item"];

export default function CheckoutLayout() {
  const current = useLocation().pathname === "/checkout" ? 1 : 0;

  return (
    <div className="flex-1 bg-[#4618ac] text-white">
      <header className="bg-[#361183]">
        <div className="max-w-[1250px] mx-auto px-4 py-6 flex flex-wrap items-center gap-6">
          {/* Put your logo here */}
          <Link to="/" className="text-2xl font-black">
            Store
          </Link>

          <ol className="flex-1 flex items-center gap-3 text-xs font-bold order-last w-full md:order-none md:w-auto">
            {STEPS.map((label, i) => (
              <Fragment key={label}>
                {i > 0 && <li aria-hidden className="h-px flex-1 bg-white/40" />}
                <li
                  aria-current={i === current ? "step" : undefined}
                  className={`flex items-center gap-2 ${
                    i === current ? "text-emerald-400" : i < current ? "" : "text-white/40"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      i === current ? "bg-emerald-400 text-white" : "bg-white/20"
                    }`}
                  >
                    {i + 1}
                  </span>
                  {label}
                </li>
              </Fragment>
            ))}
          </ol>

          <span className="ml-auto flex items-center gap-2 text-xs font-bold">
            <Globe className="w-4 h-4" /> English | EUR
          </span>
        </div>
      </header>

      <main className="max-w-[1042px] mx-auto px-4 py-10">
        <Outlet />
      </main>
    </div>
  );
}
