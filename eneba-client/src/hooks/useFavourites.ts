import { useSyncExternalStore } from "react";

const KEY = "favourites"; // JSON array of product ids
const listeners = new Set<() => void>();

let lastRaw: string | null = null;
let lastIds: string[] = [];

// Returns the same array until the stored value changes, as React requires
function read(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return lastIds;
  }
  if (raw !== lastRaw) {
    lastRaw = raw;
    try {
      const parsed: unknown = JSON.parse(raw ?? "[]");
      lastIds = Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === "string")
        : [];
    } catch {
      lastIds = [];
    }
  }
  return lastIds;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener); // changes from other tabs
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function toggle(id: string) {
  const ids = read();
  const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return;
  }
  listeners.forEach((listener) => listener());
}

export function useFavourites() {
  const ids = useSyncExternalStore(subscribe, read);
  return {
    ids,
    isFavourite: (id: string) => ids.includes(id),
    toggle,
  };
}
