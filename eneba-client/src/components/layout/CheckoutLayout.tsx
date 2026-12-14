import { Fragment } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Globe } from "lucide-react";
import SearchBar from "./SearchBar";

const STEPS = ["Krepšelis", "Mokėjimas", "Pristatymas"];

export default function CheckoutLayout() {
  const { pathname, search } = useLocation();
  const delivered = new URLSearchParams(search).get("step") === "delivery";
  const current = pathname !== "/checkout" ? 0 : delivered ? 2 : 1;

  return (
    <div className="flex-1 bg-[#4618ac] text-white">
      <header className="bg-[#361183]">
        <div className="max-w-[1250px] mx-auto px-4 py-6 flex flex-wrap items-center gap-6">
          {/* Put your logo here */}
          <Link to="/" className="text-2xl font-black">
            eneba<span className="text-eneba-accent">.</span>
          </Link>

          <ol className="flex-1 flex items-center gap-3 text-xs font-bold order-last w-full md:order-none md:w-auto">
            {STEPS.map((label, i) => (
              <Fragment key={label}>
                {i > 0 && (
                  <li aria-hidden className="h-px flex-1 bg-white/40" />
                )}
                <li
                  aria-current={i === current ? "step" : undefined}
                  className={`flex items-center gap-2 ${
                    i === current
                      ? "text-emerald-400"
                      : i < current
                        ? ""
                        : "text-white/40"
                  }`}
                >
                  {label}
                </li>
              </Fragment>
            ))}
          </ol>
          <span className="flex items-center gap-2 text-xs font-bold">
            <Globe className="w-4 h-4" /> Lietuvių | EUR
          </span>
        </div>
      </header>

      <main className="max-w-[1042px] mx-auto px-4 py-10">
        <Outlet />
      </main>
    </div>
  );
}
