import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

export default function SearchBar({ className = "" }: { className?: string }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        navigate(`/store?q=${encodeURIComponent(query.trim())}`);
      }}
      className={`relative ${className}`}
    >
      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-white/70" />
      <input
        type="search"
        aria-label="Search games"
        placeholder="Ieškoti žaidimų"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full h-9 bg-transparent border border-white/50 focus:border-yellow-400 pl-9 pr-3 text-sm text-white placeholder:text-white/50 outline-none"
      />
    </form>
  );
}
