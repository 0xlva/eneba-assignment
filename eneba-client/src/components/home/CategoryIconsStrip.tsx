import React, { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface CategoryIconItem {
  label: string;
  to: string;
  icon: React.ReactNode;
}

const CATEGORY_ITEMS: CategoryIconItem[] = [
  {
    label: "Žaidimai",
    to: "/store",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="w-9 h-9"
      >
        <rect x="4" y="11" width="28" height="15" rx="7.5" />
        <path d="M11 16v5M8.5 18.5h5" strokeLinecap="round" />
        <circle cx="23.5" cy="17" r="1.1" fill="currentColor" stroke="none" />
        <circle cx="26.5" cy="20" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "Žaid. Kortelės",
    to: "/store?type=Game+Card",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="w-9 h-9"
      >
        <rect x="11" y="7" width="18" height="12" rx="2" />
        <path d="M11 11h18" />
        <rect x="5" y="15" width="22" height="13" rx="6.5" fill="#4618AC" />
        <path d="M10.5 19.5v4M8.5 21.5h4" strokeLinecap="round" />
        <circle cx="20.5" cy="20.5" r="1" fill="currentColor" stroke="none" />
        <circle cx="22.8" cy="22.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "eDovanų kortelės",
    to: "/store?type=Gift+Card",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="w-9 h-9"
      >
        <rect x="13" y="8" width="17" height="11" rx="2" />
        <path d="M13 12h17" />
        <rect x="6" y="16" width="14" height="12" rx="1.5" fill="#4618AC" />
        <path d="M13 16v12M6 21h14" />
        <path d="M13 16c-1.5-2.5-4.5-2.5-4.5 0h4.5zm0 0c1.5-2.5 4.5-2.5 4.5 0H13z" />
      </svg>
    ),
  },
  {
    label: "E-money kortelės",
    to: "/store?type=Gift+Card&q=money",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="w-9 h-9"
      >
        <rect x="9" y="7" width="13" height="22" rx="2.5" />
        <text
          x="15.5"
          y="21.5"
          textAnchor="middle"
          fill="currentColor"
          stroke="none"
          fontSize="11"
          fontWeight="800"
        >
          $
        </text>
        <path
          d="M25 12a5 5 0 0 1 0 7M27.5 9.5a8.5 8.5 0 0 1 0 12"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    label: "Steam",
    to: "/store?platform=Steam",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="w-9 h-9"
      >
        <circle cx="18" cy="18" r="12" />
        <circle cx="22" cy="14.5" r="3" />
        <circle cx="14.5" cy="22" r="2.2" />
        <path d="M16.2 20.5l4.2-4.3M7 19.5l5.5 2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "Steam papildymai",
    to: "/store?platform=Steam&type=Gift+Card",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="w-9 h-9"
      >
        <rect x="13" y="8" width="17" height="11" rx="2" />
        <path d="M13 12h17" />
        <circle cx="14" cy="21" r="7" fill="#4618AC" />
        <circle cx="16" cy="19.5" r="1.7" />
        <circle cx="12" cy="23" r="1.3" />
        <path d="M13 22l2-2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "PSN",
    to: "/store?platform=PlayStation",
    icon: (
      <svg viewBox="0 0 36 36" fill="currentColor" className="w-9 h-9">
        <path d="M15.5 8.5v17.8l3.6 1.1V12.8c0-.8.4-1.3 1-1.1.7.2.9.8.9 1.6v6.2c2.5 1.2 4.4 0 4.4-3.3 0-3.4-1.2-4.9-4.7-6.1-1.4-.5-3.6-1.2-5.2-1.6zM7.2 23.6c-1.8.6-2.1 1.9-.6 2.5 1.6.6 3.9.7 5.9.2l2.1-.7v-2.2l-2.6.8c-1 .3-2 .2-2.4-.1-.4-.3-.1-.7.9-1l3.7-1.2v-2.1l-7 2.2zm14.4 1.3l-2.1.7v2.1l5.7-1.8c1.7-.6 2-1.8.5-2.4-1.5-.6-3.7-.7-5.7-.2l-.5.2v2l1.6-.5c1-.3 2-.2 2.4.1.4.3.1.7-.9 1z" />
      </svg>
    ),
  },
  {
    label: "Xbox",
    to: "/store?platform=Xbox",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="w-9 h-9"
      >
        <circle cx="18" cy="18" r="11.5" fill="currentColor" />
        <path
          d="M11.5 10.5c2.2 1.2 4.5 3.3 6.5 5.8 2-2.5 4.3-4.6 6.5-5.8M10 24.5c1.8-3.3 4.6-6.2 8-8.2 3.4 2 6.2 4.9 8 8.2"
          stroke="#4618AC"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    label: "FIFA",
    to: "/store?q=FIFA",
    icon: (
      <div className="h-9 flex items-center justify-center">
        <span className="font-black italic tracking-tighter text-[17px] leading-none text-white">
          FIFA
        </span>
      </div>
    ),
  },
  {
    label: "Fortnite",
    to: "/store?q=Fortnite",
    icon: (
      <div className="h-9 flex items-center justify-center">
        <span className="px-1.5 py-0.5 border-2 border-white font-black text-[15px] leading-none tracking-tight text-white">
          F
        </span>
      </div>
    ),
  },
  {
    label: "Amazon",
    to: "/store?q=Amazon",
    icon: (
      <svg viewBox="0 0 36 36" fill="none" className="w-9 h-9">
        <text
          x="18"
          y="21"
          textAnchor="middle"
          fill="currentColor"
          fontSize="21"
          fontWeight="900"
          fontFamily="sans-serif"
        >
          a
        </text>
        <path
          d="M10.5 25.5c4.5 2.6 10.5 2.6 15 0"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M23.5 24.2l2.3 1.1-1.3 2.1"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Apple",
    to: "/store?q=Apple",
    icon: (
      <svg viewBox="0 0 36 36" fill="currentColor" className="w-9 h-9">
        <path d="M22.7 18.8c0-2.7 2.2-4 2.3-4.1-1.3-1.8-3.2-2.1-3.9-2.1-1.6-.2-3.2 1-4 1s-2.1-.9-3.5-.9c-1.8 0-3.4 1-4.3 2.6-1.9 3.2-.5 8 1.3 10.6.9 1.3 1.9 2.7 3.3 2.6 1.3-.1 1.8-.8 3.4-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.2-2.5 1-1.5 1.4-2.9 1.4-3-.1-.1-2.6-1-2.6-4.2zM20 10.8c.7-.9 1.2-2.1 1.1-3.3-1 .1-2.3.7-3 1.5-.6.7-1.2 2-1.1 3.1 1.2.1 2.3-.5 3-1.3z" />
      </svg>
    ),
  },
  {
    label: "Nintendo",
    to: "/store?platform=Nintendo",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="w-9 h-9"
      >
        <rect x="8" y="8" width="8" height="20" rx="3" />
        <circle cx="12" cy="14" r="1.4" fill="currentColor" stroke="none" />
        <rect x="20" y="8" width="8" height="20" rx="3" fill="currentColor" />
        <circle cx="24" cy="21" r="1.4" fill="#4618AC" stroke="none" />
      </svg>
    ),
  },
  {
    label: "Minecraft",
    to: "/store?q=Minecraft",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="w-9 h-9"
      >
        <rect x="7" y="7" width="22" height="22" rx="2.5" />
        <rect
          x="11"
          y="12"
          width="4.5"
          height="4.5"
          fill="currentColor"
          stroke="none"
        />
        <rect
          x="20.5"
          y="12"
          width="4.5"
          height="4.5"
          fill="currentColor"
          stroke="none"
        />
        <path
          d="M15.5 17.5h5v3h2.5v4.5h-2.5v-2h-5v2H13v-4.5h2.5v-3z"
          fill="currentColor"
          stroke="none"
        />
      </svg>
    ),
  },
  {
    label: "Roblox",
    to: "/store?q=Roblox",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        className="w-9 h-9"
      >
        <g transform="rotate(14 18 18)">
          <rect x="8.5" y="8.5" width="19" height="19" rx="1.5" />
          <rect
            x="15.5"
            y="15.5"
            width="5"
            height="5"
            fill="currentColor"
            stroke="none"
          />
        </g>
      </svg>
    ),
  },
  {
    label: "Valorant",
    to: "/store?q=Valorant",
    icon: (
      <svg viewBox="0 0 36 36" fill="currentColor" className="w-9 h-9">
        <path d="M7 10.5l10.2 15h4.3L11.3 10.5H7zm22 0h-4.3l-5.4 8h4.3L29 10.5z" />
      </svg>
    ),
  },
  {
    label: "League of Legends",
    to: "/store?q=League+of+Legends",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="w-9 h-9"
      >
        <circle cx="18" cy="18" r="11.5" />
        <path d="M14 11v13.5h9.5" strokeWidth="2.4" strokeLinecap="square" />
      </svg>
    ),
  },
  {
    label: "EA App",
    to: "/store?platform=EA+App",
    icon: (
      <div className="h-9 flex items-center justify-center">
        <span className="font-black italic tracking-tighter text-[19px] leading-none text-white">
          EA
        </span>
      </div>
    ),
  },
  {
    label: "Ubisoft Connect",
    to: "/store?platform=Ubisoft",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="w-9 h-9"
      >
        <path
          d="M18 7.5c6 0 10.5 4.4 10.5 10.3 0 5.4-4.2 9.7-9.6 9.7-4.5 0-8.1-3.4-8.1-7.7 0-3.5 2.7-6.3 6.2-6.3 2.7 0 4.8 2 4.8 4.6 0 2-1.5 3.6-3.5 3.6-1.4 0-2.5-1.1-2.5-2.4"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    label: "Battle.net",
    to: "/store?platform=Battle.net",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="w-9 h-9"
      >
        <ellipse
          cx="18"
          cy="18"
          rx="12"
          ry="5.2"
          transform="rotate(-30 18 18)"
        />
        <ellipse
          cx="18"
          cy="18"
          rx="12"
          ry="5.2"
          transform="rotate(30 18 18)"
        />
        <ellipse
          cx="18"
          cy="18"
          rx="12"
          ry="5.2"
          transform="rotate(90 18 18)"
        />
        <circle cx="18" cy="18" r="2.2" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "Spotify",
    to: "/store?q=Spotify",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="w-9 h-9"
      >
        <circle cx="18" cy="18" r="11.5" />
        <path
          d="M12.2 15c3.8-1.1 8.1-.9 11.6.9"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M13.2 18.7c3-.9 6.4-.7 9.2.7"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M14.2 22.2c2.3-.7 4.9-.5 7 .5"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    label: "Netflix",
    to: "/store?q=Netflix",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        className="w-9 h-9"
      >
        <path
          d="M12.5 27V9l11 18V9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Progr. įranga",
    to: "/store?type=Software",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="w-9 h-9"
      >
        <rect x="6" y="8" width="24" height="16" rx="2" />
        <path d="M13 28h10M18 24v4" strokeLinecap="round" />
        <path
          d="M14.5 14l-2.5 2.2 2.5 2.2M21.5 14l2.5 2.2-2.5 2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Mobilieji žaidimai",
    to: "/store?q=Mobile",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="w-9 h-9"
      >
        <rect x="11" y="6" width="14" height="24" rx="2.5" />
        <path d="M16 9h4" strokeLinecap="round" />
        <circle cx="18" cy="26.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "Prenumeratos",
    to: "/store?type=Subscription",
    icon: (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="w-9 h-9"
      >
        <path
          d="M18 7l3.1 6.3 7 1-5 4.9 1.2 6.9L18 22.8l-6.3 3.3 1.2-6.9-5-4.9 7-1L18 7z"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

export default function CategoryIconsStrip() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const [maxOffset, setMaxOffset] = useState(0);

  useEffect(() => {
    const updateBounds = () => {
      if (!viewportRef.current || !trackRef.current) return;
      const max = Math.max(
        0,
        trackRef.current.scrollWidth - viewportRef.current.clientWidth,
      );
      setMaxOffset(max);
      setOffset((prev) => Math.min(prev, max));
    };

    updateBounds();
    window.addEventListener("resize", updateBounds);
    return () => window.removeEventListener("resize", updateBounds);
  }, []);

  const handleSlide = (direction: "left" | "right") => {
    const step = 360;
    setOffset((prev) =>
      direction === "left"
        ? Math.max(0, prev - step)
        : Math.min(maxOffset, prev + step),
    );
  };

  const canGoLeft = offset > 0;
  const canGoRight = offset < maxOffset;

  return (
    <section className="w-full bg-[#4618AC] border-b border-white/10 select-none">
      <div className="max-w-page mx-auto px-4 flex items-center gap-1">
        {/* Left Arrow Button */}
        <button
          type="button"
          onClick={() => handleSlide("left")}
          disabled={!canGoLeft}
          aria-label="Slinkti kairėn"
          className={`flex items-center justify-center w-8 h-8 rounded-full transition shrink-0 ${
            canGoLeft
              ? "text-white hover:bg-white/15 cursor-pointer"
              : "text-white/25 cursor-default"
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Overflow-Hidden Viewport (No Scrollbar, Button-Controlled Only) */}
        <div ref={viewportRef} className="flex-1 overflow-hidden py-5">
          <div
            ref={trackRef}
            style={{ transform: `translateX(-${offset}px)` }}
            className="flex items-start justify-between gap-2 transition-transform duration-300 ease-out"
          >
            {CATEGORY_ITEMS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                draggable={false}
                className="group flex flex-col items-center text-center min-w-[84px] max-w-[92px] shrink-0 gap-2 text-white hover:text-eneba-accent transition"
              >
                <div className="h-10 flex items-center justify-center group-hover:-translate-y-0.5 transition-transform duration-200">
                  {item.icon}
                </div>
                <span className="text-[12px] font-bold leading-tight whitespace-normal">
                  {item.label}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Right Arrow Button */}
        <button
          type="button"
          onClick={() => handleSlide("right")}
          disabled={!canGoRight}
          aria-label="Slinkti dešinėn"
          className={`flex items-center justify-center w-8 h-8 rounded-full transition shrink-0 ${
            canGoRight
              ? "text-white hover:bg-white/15 cursor-pointer"
              : "text-white/25 cursor-default"
          }`}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
}
