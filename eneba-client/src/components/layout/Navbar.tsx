import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  Menu,
  User,
  X,
  ChevronRight,
  Gamepad2,
  Monitor,
  Gift,
  Percent,
} from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { CartIcon, HeartIcon } from "../../components/icons";
import AccountMenu from "./AccountMenu";
import { useFavourites } from "../../hooks/useFavourites";

interface NavFilterItem {
  label: string;
  to: string;
  badge?: string;
}

const STORE_NAV_FILTERS: NavFilterItem[] = [
  { label: "Žaidimai", to: "/store?type=Game+Key" },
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

export default function Navbar() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const navigate = useNavigate();
  const { totalCount } = useCart();
  const { isAuthenticated } = useAuth();
  const favouriteCount = useFavourites().ids.length;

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
    setSearchOpen(false);
    navigate(`/store?q=${encodeURIComponent(query.trim())}`);
  };

  const searchForm = (className: string, autoFocus = false) => (
    <form onSubmit={handleSearch} className={`relative ${className}`}>
      <Search className="w-5 h-5 text-white/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={query}
        autoFocus={autoFocus}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Ieškoti žaidimų, papildymų ir daugiau"
        className="w-full h-12 bg-transparent border border-white/85 focus:border-eneba-accent rounded-none pl-11 pr-4 text-base lg:text-[20px] font-[600] text-white placeholder-white/55 outline-none transition"
      />
    </form>
  );

  const iconButton =
    "relative p-2 rounded-full transition-colors text-white hover:text-eneba-accent cursor-pointer";

  return (
    <>
      <header className="sticky top-0 z-40 w-full">
        {/* Top Main Bar */}
        <div className="w-full bg-[#4618AC]">
          <div className="max-w-page mx-auto px-4 h-14 lg:h-[105px] flex items-center justify-between gap-4">
            {/* Left: Menu (mobile) + Logo + Search + Locale (desktop) */}
            <div className="flex items-center gap-3 lg:gap-5 flex-1">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Atidaryti meniu"
                className="lg:hidden p-1 text-[#ffd814] cursor-pointer"
              >
                <Menu className="w-6 h-6" />
              </button>

              <Link
                to="/"
                className="text-[24px] lg:text-[36px] font-black tracking-tight flex items-center gap-1.5 shrink-0"
              >
                <span>
                  eneba<span className="text-eneba-accent">.</span>
                </span>
              </Link>

              {searchForm("hidden lg:block flex-1 max-w-xl")}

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

            {/* Right: Search (mobile), Wishlist, Cart, Profile */}
            <div className="flex items-center gap-1 lg:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(!searchOpen)}
                aria-label="Paieška"
                aria-expanded={searchOpen}
                className={`lg:hidden ${iconButton}`}
              >
                <Search className="w-6 h-6" />
              </button>

              <Link
                to="/favourites"
                title="Pageidavimų sąrašas"
                className={iconButton}
              >
                <HeartIcon className="w-6 h-6 lg:w-5 lg:h-5" />
                {favouriteCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#D32252] text-white text-[11px] font-extrabold w-[18px] h-[18px] rounded-full flex items-center justify-center">
                    {favouriteCount}
                  </span>
                )}
              </Link>

              <Link to="/cart" title="Krepšelis" className={iconButton}>
                <CartIcon className="w-6 h-6 lg:w-5 lg:h-5" />
                {totalCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#D32252] text-white text-[11px] font-extrabold w-[18px] h-[18px] rounded-full flex items-center justify-center">
                    {totalCount}
                  </span>
                )}
              </Link>

              {isAuthenticated ? (
                <AccountMenu />
              ) : (
                <>
                  <Link
                    to="/login"
                    aria-label="Prisijungti"
                    className={`lg:hidden ${iconButton}`}
                  >
                    <User className="w-6 h-6" />
                  </Link>

                  <div className="hidden lg:flex items-center gap-2 text-[14px] font-bold font-[metropolis] whitespace-nowrap shrink-0">
                    <Link
                      to="/login"
                      className="flex items-center gap-1.5 text-white hover:text-eneba-accent-hover"
                    >
                      <User className="w-5 h-5 stroke-[2] shrink-0" />
                      Prisijungti
                    </Link>
                    <span className="text-white font-normal select-none text-[20px]">
                      |
                    </span>
                    <Link
                      to="/register"
                      className="text-white hover:text-eneba-accent transition"
                    >
                      Registruotis
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>

          {searchOpen && (
            <div className="lg:hidden px-4 pb-3">
              {searchForm("w-full", true)}
            </div>
          )}
        </div>

        {/* Bottom Store Filters Strip (desktop) */}
        <nav className="hidden lg:block w-full bg-[#341281]">
          <div className="max-w-page mx-auto px-2 h-11 flex items-center overflow-x-auto no-scrollbar text-[16px] font-[Metropolis] text-white/95 whitespace-nowrap">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-[11px] p-[10px] h-[50px] font-medium text-[#e4dff5] antialiased hover:bg-[#1f0a4d] hover:text-eneba-accent cursor-pointer select-none"
            >
              <Menu className="size-6 shrink-0 opacity-70" />
              <span>Kategorijos</span>
            </button>

            {STORE_NAV_FILTERS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="p-[10px] inline-flex items-center gap-1.5 h-[50px] font-[400] antialiased hover:bg-[#1f0a4d] hover:text-eneba-accent"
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
          <div className="h-[72px] px-5 flex items-center justify-between border-b border-white/10 shrink-0">
            <span className="font-black text-lg">Kategorijos</span>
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
            <div className="space-y-1">
              {DRAWER_PLATFORMS.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold text-white/90 hover:text-eneba-accent"
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-white" />
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
