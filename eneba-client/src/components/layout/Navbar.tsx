import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  ShoppingCart,
  Heart,
  LogOut,
  Package,
  User,
  X,
  Gamepad2,
  Monitor,
  Gift,
  Percent,
  ChevronRight,
} from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";

interface NavFilterItem {
  label: string;
  to: string;
  badge?: string;
}

const STORE_NAV_FILTERS: NavFilterItem[] = [
  { label: "Žaidimai", to: "/store?type=Game" },
  { label: "Progr. įranga", to: "/store?type=Software" },
  { label: "E. kortelės", to: "/store?type=Gift+Card" },
];

const DRAWER_PLATFORMS = [
  { label: "Visi žaidimai", to: "/store" },
  { label: "Steam", to: "/store?platform=Steam" },
  { label: "Epic Games", to: "/store?platform=Epic+Games" },
  { label: "PlayStation", to: "/store?platform=PlayStation" },
  { label: "Xbox", to: "/store?platform=Xbox" },
  { label: "Nintendo", to: "/store?platform=Nintendo" },
];

const DRAWER_TYPES = [
  { label: "Žaidimų raktai", to: "/store?type=Game+Key", icon: Gamepad2 },
  { label: "Papildymai (DLC)", to: "/store?type=DLC", icon: Monitor },
  { label: "E. dovanų kortelės", to: "/store?type=Gift+Card", icon: Gift },
  { label: "Išpardavimai iki 25 €", to: "/store?maxPrice=25", icon: Percent },
];

export default function Navbar() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const { totalCount } = useCart();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  // Close drawer on Escape key and lock background scroll while open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };

    if (drawerOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/store?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full">
        {/* Top Main Bar */}
        <div className="w-full bg-[#4618AC]">
          <div className="max-w-page mx-auto px-4 h-[105px] flex items-center justify-between gap-4">
            {/* Left: Logo + Search + Locale */}
            <div className="flex items-center gap-5 flex-1">
              <Link
                to="/"
                className="text-2xl font-black tracking-tight flex items-center gap-1.5 shrink-0"
              >
                <span className="bg-eneba-accent text-eneba-bg px-2 py-0.5 rounded font-black">
                  E
                </span>
                <span>
                  ENEBA<span className="text-eneba-accent">.</span>
                </span>
              </Link>

              <form
                onSubmit={handleSearch}
                className="flex-1 max-w-xl relative"
              >
                <Search className="w-5 h-5 text-white/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ieškoti žaidimų, papildymų ir daugiau"
                  className="w-full h-11 bg-transparent border border-white/85 focus:border-eneba-accent rounded-none pl-11 pr-4 text-[15px] font-medium text-white placeholder-white/75 outline-none transition"
                />
              </form>

              <div className="hidden lg:flex items-center gap-2 text-xs font-semibold text-white/95 shrink-0 select-none">
                <span
                  className="w-4 h-4 rounded-full overflow-hidden inline-flex flex-col shrink-0 border border-white/20"
                  aria-hidden="true"
                >
                  <span className="h-1/3 w-full bg-[#FDB913]" />
                  <span className="h-1/3 w-full bg-[#006A44]" />
                  <span className="h-1/3 w-full bg-[#C1272D]" />
                </span>
                <span>Lietuvių</span>
                <span className="text-white/40">|</span>
                <span>EUR</span>
              </div>
            </div>

            {/* Right: Wishlist, Cart, Profile */}
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/store"
                title="Pageidavimų sąrašas"
                className="p-2 hover:bg-white/10 rounded-full transition text-white"
              >
                <Heart className="w-5 h-5" />
              </Link>

              <Link
                to="/cart"
                title="Krepšelis"
                className="relative p-2 hover:bg-white/10 rounded-full transition text-white"
              >
                <ShoppingCart className="w-5 h-5" />
                {totalCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-eneba-accent text-eneba-bg text-[11px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center">
                    {totalCount}
                  </span>
                )}
              </Link>

              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <Link
                    to="/orders"
                    title="Mano raktai"
                    className="hidden sm:flex items-center gap-1.5 text-xs font-bold bg-[#3B1296] hover:bg-eneba-card px-3 py-1.5 rounded-full border border-white/20 transition"
                  >
                    <Package className="w-3.5 h-3.5 text-eneba-teal" />
                    <span>Mano raktai</span>
                  </Link>

                  <Link
                    to="/orders"
                    title={user?.username || "Paskyra"}
                    className="w-9 h-9 rounded-full bg-[#5D737E] border-2 border-white/80 flex items-center justify-center text-xs font-black text-white uppercase overflow-hidden"
                  >
                    {user?.username?.slice(0, 2) || "U"}
                  </Link>

                  <button
                    onClick={logout}
                    title="Atsijungti"
                    className="p-1.5 hover:bg-white/10 rounded-full text-white/80 hover:text-white transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <Link
                  to="/auth"
                  title="Prisijungti"
                  className="w-9 h-9 rounded-full bg-[#5D737E] border-2 border-white/75 hover:border-eneba-accent flex items-center justify-center text-white transition"
                >
                  <User className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Store Filters Strip */}
        <nav className="w-full bg-[#341281]">
          <div className="max-w-page mx-auto px-4 h-11 flex items-center gap-6 overflow-x-auto no-scrollbar text-[18px] font-semibold text-white/95 whitespace-nowrap">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex items-center gap-2 hover:text-eneba-accent transition cursor-pointer py-1"
            >
              <svg
                viewBox="0 0 30 30"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                className="w-4 h-4"
              >
                <line x1="3" y1="4" x2="28" y2="4" />
                <line x1="3" y1="14" x2="28" y2="14" />
                <line x1="3" y1="24" x2="28" y2="24" />
              </svg>
              <span>Kategorijos</span>
            </button>

            {STORE_NAV_FILTERS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="flex items-center gap-1.5 hover:text-eneba-accent transition py-1"
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-amber-400 text-white text-[10px] font-black px-1.5 py-0.2 rounded-xs leading-tight">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </nav>
      </header>

      {/* Left Slide-Over Categories Drawer */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${
          drawerOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!drawerOpen}
      >
        {/* Darkened Backdrop */}
        <div
          onClick={() => setDrawerOpen(false)}
          className="absolute inset-0 bg-black/65"
        />

        {/* Sliding Panel */}
        <aside
          className={`relative w-102 max-w-[85vw] h-full bg-[#4618AC] border-r border-white/15 shadow-2xl flex flex-col transform transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Drawer Header */}
          <div className="h-[72px] px-5 bg-[#4618AC] flex items-center justify-between border-b border-white/10 shrink-0">
            <div className="flex items-center gap-2 font-black text-lg">
              <span>Kategorijos</span>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Uždaryti meniu"
              className="p-2 text-white/80 hover:text-[#D25F90] cursor-pointer transition rounded-full"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Drawer Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {/* Platforms */}
            <div>
              <div className="space-y-1">
                {DRAWER_PLATFORMS.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold text-white/90 hover:text-eneba-accent"
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="w-4 h-4 text-white/100" />
                  </Link>
                ))}
              </div>
            </div>
            {/* Types */}
            <div>
              <div className="space-y-1">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-white/50 mb-2.5">
                  to be done
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
