import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Gamepad2, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const ROW =
  "w-full flex items-center gap-3 px-5 py-3 text-sm font-medium text-white hover:bg-white/10 cursor-pointer transition";

export default function AccountMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const initials = user?.username?.slice(0, 2) || "U";

  // Close after moving to another page
  useEffect(() => setOpen(false), [pathname]);

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Paskyra"
        aria-expanded={open}
        className="w-9 h-9 rounded-full bg-[#5D737E] border-2 border-white/80 flex items-center justify-center text-xs font-black text-white uppercase cursor-pointer"
      >
        {initials}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-3 w-72 max-w-[calc(100vw-2rem)] bg-[#5724cc] shadow-2xl z-50 text-left">
          {/* Pointer arrow */}
          <span className="absolute -top-1.5 right-3 w-3 h-3 rotate-45 bg-[#5724cc]" />

          <div className="flex items-center gap-3 mx-5 py-4 border-b border-white/15">
            <span className="w-9 h-9 shrink-0 rounded-full bg-[#5D737E] border border-white/70 flex items-center justify-center text-xs font-black uppercase">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate" title={user?.username}>
                {user?.username}
              </p>
              <p className="text-sm text-white/60 truncate" title={user?.email}>
                {user?.email}
              </p>
            </div>
          </div>

          <div className="py-2">
            <Link to="/orders" onClick={() => setOpen(false)} className={ROW}>
              <Gamepad2 className="w-4 h-4" />
              Raktų biblioteka
            </Link>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                logout();
              }}
              className={ROW}
            >
              <LogOut className="w-4 h-4" />
              Atsijungti
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
