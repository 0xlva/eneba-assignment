import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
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
import { CartIcon, HeartIcon } from "../../components/icons";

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
                className="text-[36px] font-black tracking-tight flex items-center gap-1.5 shrink-0"
              >
                <span>
                  eneba<span className="text-eneba-accent">.</span>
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
                  className="w-full h-12.5 bg-transparent border border-white/85 focus:border-eneba-accent rounded-none pl-11 pr-4 text-[20px] font-[600] text-white placeholder-white/55 outline-none transition"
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
                <span className="text-white">|</span>
                <span>EUR</span>
              </div>
            </div>

            {/* Right: Wishlist, Cart, Profile */}
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/store"
                title="Pageidavimų sąrašas"
                className="p-2 rounded-full transition-colors text-white hover:text-eneba-accent"
              >
                <HeartIcon className="w-5 h-5" />
              </Link>

              <Link
                to="/cart"
                title="Krepšelis"
                className="p-2 rounded-full transition-colors text-white hover:text-eneba-accent"
              >
                <CartIcon className="w-5 h-5" />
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
                <div className="flex items-center gap-2 text-[14px] font-bold font-[metropolis] whitespace-nowrap shrink-0">
                  <div className="flex items-center gap-1.5 hover:text-eneba-accent-hover">
                    <User className="w-5 h-5 stroke-[2] shrink-0" />
                    <Link
                      to="/auth"
                      className="text-white hover:text-eneba-accent-hover"
                    >
                      Prisijungti
                    </Link>
                  </div>
                  <span className="text-white font-normal select-none text-[20px]">
                    |
                  </span>
                  <Link
                    to="/auth?mode=register"
                    className="text-white hover:text-eneba-accent transition"
                  >
                    Registruotis
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Store Filters Strip */}
        <nav className="w-full bg-[#341281] ">
          <div className="max-w-page mx-auto px-2 h-11 flex items-center overflow-x-auto no-scrollbar text-[16px] font-[Metropolis] text-white/95 whitespace-nowrap">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-[11px] p-[10px] font-[Metropolis] text-[16px] h-[50px] font-medium text-[#e4dff5] antialiased hover:bg-[#1f0a4d] hover:text-eneba-accent cursor-pointer select-none"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                className="size-6 shrink-0 opacity-70"
                aria-hidden="true"
              >
                <path d="M2.25 6h19.5M2.25 12h19.5M2.25 18h19.5" />
              </svg>
              <span>Kategorijos</span>
            </button>

            {STORE_NAV_FILTERS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="p-[10px] inline-flex items-center gap-1.5 h-[50px] text-[16px] font-[400] antialiased hover:bg-[#1f0a4d] hover:text-eneba-accent"
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-amber-400 text-white text-[10px] font-black px-1.5 py-0.5 rounded-xs leading-none">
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
