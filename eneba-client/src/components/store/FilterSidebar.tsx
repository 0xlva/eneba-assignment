import React, { useState } from "react";

export type Option = { value: string; count: number };

type Props = {
  minPrice: string;
  maxPrice: string;
  region: string;
  types: Option[];
  selectedTypes: string[];
  platforms: Option[];
  selectedPlatforms: string[];
  onChange: (key: string, value: string) => void;
  onToggle: (key: string, value: string) => void;
};

const field =
  "w-full min-w-0 h-8 rounded-sm border border-white/30 bg-[#4618a8] px-2 text-sm text-white focus:outline-none focus:border-[#ffd814]";

function Section({
  title,
  badge = 0,
  children,
}: {
  title: string;
  badge?: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);

  return (
    <section className="border-b border-white/20 last:border-b-0 px-4 py-3">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 text-left text-sm font-bold"
      >
        <span className="flex-1">{title}</span>
        {badge > 0 && (
          <span className="grid h-4 min-w-4 place-items-center rounded-full bg-[#ffd814] px-1 text-[11px] text-[#2b0a6b]">
            {badge}
          </span>
        )}
        <svg
          viewBox="0 0 12 8"
          className={`h-2 w-3 transition-transform ${open ? "" : "rotate-180"}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M1 7l5-5 5 5" />
        </svg>
      </button>
      {open && <div className="mt-3">{children}</div>}
    </section>
  );
}

function CheckList({
  options,
  selected,
  onToggle,
}: {
  options: Option[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <ul className="space-y-2.5">
      {options.map(({ value, count }) => {
        const checked = selected.includes(value);
        return (
          <li key={value}>
            <label className="flex cursor-pointer items-center gap-3 text-xs">
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(value)}
                className="peer sr-only"
              />
              <span
                className={`grid h-4 w-4 shrink-0 place-items-center rounded-sm border text-[11px] font-black peer-focus-visible:ring-2 peer-focus-visible:ring-white ${
                  checked
                    ? "border-[#ffd814] bg-[#ffd814] text-[#2b0a6b]"
                    : "border-white/60"
                }`}
              >
                {checked && "✓"}
              </span>
              <span className="flex-1">{value}</span>
              <span className="text-white/60">{count}</span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}

export function FilterSidebar(props: Props) {
  const [platformSearch, setPlatformSearch] = useState("");

  const visiblePlatforms = props.platforms.filter((p) =>
    p.value.toLowerCase().includes(platformSearch.trim().toLowerCase()),
  );

  // Uncontrolled input: applies on blur or Enter, not on every keystroke.
  const priceInput = (key: "minPrice" | "maxPrice", value: string) => (
    <input
      key={`${key}-${value}`}
      type="number"
      min={0}
      defaultValue={value}
      aria-label={key === "minPrice" ? "Mažiausia kaina" : "Didžiausia kaina"}
      onBlur={(e) => {
        if (e.target.value !== value) props.onChange(key, e.target.value);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      className={field}
    />
  );

  return (
    <aside className="h-fit w-full shrink-0 rounded-sm bg-[#5a22d1] text-white md:w-56">
      <Section title="Kainos intervalas (EUR)">
        <div className="flex items-center gap-2">
          {priceInput("minPrice", props.minPrice)}
          <span>-</span>
          {priceInput("maxPrice", props.maxPrice)}
        </div>
      </Section>

      <Section title="Regionas">
        <select
          aria-label="Country"
          value={props.region}
          onChange={(e) => props.onChange("region", e.target.value)}
          className={field}
        >
          <option value="ALL">Visos šalys</option>
          <option value="GLOBAL">Global</option>
          <option value="EUROPE">Europa</option>
          <option value="NORTH AMERICA">Šiaurės amerika</option>
        </select>
      </Section>

      <Section title="Produkto tipas" badge={props.selectedTypes.length}>
        <CheckList
          options={props.types}
          selected={props.selectedTypes}
          onToggle={(v) => props.onToggle("type", v)}
        />
      </Section>

      <Section title="Platformos" badge={props.selectedPlatforms.length}>
        <input
          type="search"
          value={platformSearch}
          onChange={(e) => setPlatformSearch(e.target.value)}
          placeholder="Ieškoti..."
          aria-label="Search platforms"
          className={`${field} mb-3`}
        />
        <div className="max-h-80 overflow-y-auto">
          <CheckList
            options={visiblePlatforms}
            selected={props.selectedPlatforms}
            onToggle={(v) => props.onToggle("platform", v)}
          />
        </div>
      </Section>
    </aside>
  );
}
