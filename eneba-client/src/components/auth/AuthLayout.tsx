import { Globe } from "lucide-react";
import { Outlet } from "react-router-dom";
import SearchBar from "../layout/SearchBar";

const FOOTER_LINKS = ["Į parduotuvę"];

export default function AuthLayout() {
  return (
    <div className="flex-1 min-h-screen flex flex-col bg-[#200a4d] text-white">
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 py-10 flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-10">
        <p className="text-4xl lg:text-7xl xl:text-[80px] font-black leading-[1.1] text-center lg:text-left">
          Sveiki!
          <br />
          Malonu jus matyti!
        </p>
        <div className="w-full max-w-[380px] shrink-0 bg-[#4618ac] px-6 sm:px-10 py-8">
          <Outlet />
        </div>
      </main>

      <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-4 py-6 text-sm">
        <span className="flex items-center gap-1.5">
          <Globe className="w-4 h-4" /> Lietuvių
        </span>
        {/* Point these to your real pages */}
        {FOOTER_LINKS.map((label) => (
          <a key={label} href="/" className="font-bold hover:underline">
            {label}
          </a>
        ))}
        <span className="text-xs">
          Eneba {new Date().getFullYear()}. Mokomasis projektas.
        </span>
      </footer>
    </div>
  );
}
