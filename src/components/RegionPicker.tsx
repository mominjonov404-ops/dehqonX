"use client";

import { useMemo, useState } from "react";

type Region = { id: number; name: string };

/** Ixcham viloyat tanlagich. Forma ichida hidden "region" maydonini yangilaydi. */
export default function RegionPicker({ regions, initial }: { regions: Region[]; initial: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [value, setValue] = useState(initial);

  const current = regions.find((r) => String(r.id) === value);
  const filtered = useMemo(
    () => regions.filter((r) => r.name.toLowerCase().includes(query.trim().toLowerCase())),
    [regions, query],
  );

  function pick(id: string) {
    setValue(id);
    setOpen(false);
    setQuery("");
  }

  return (
    <div className="relative min-w-0">
      <input type="hidden" name="region" value={value} />
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-dx-dark/15 bg-white px-4 py-3 text-left text-sm transition hover:border-dx-light"
      >
        <span className="truncate">{current?.name ?? "Barcha viloyatlar"}</span>
        <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0 fill-current" aria-hidden="true">
          <path d="M5.5 7.5L10 12l4.5-4.5" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-20 mt-2 rounded-2xl border border-dx-dark/10 bg-white p-3 shadow-xl sm:w-[440px]">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Viloyat qidirish"
            className="mb-2 w-full rounded-lg border border-dx-dark/15 px-3 py-2 text-sm outline-none focus:border-dx-light"
          />
          <ul className="grid max-h-64 grid-cols-1 gap-1 overflow-y-auto sm:grid-cols-2">
            <li>
              <button type="button" onClick={() => pick("")} className={`w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-dx-cream ${value === "" ? "font-semibold text-dx-dark" : ""}`}>
                Barcha viloyatlar
              </button>
            </li>
            {filtered.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => pick(String(r.id))} className={`w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-dx-cream ${value === String(r.id) ? "font-semibold text-dx-dark" : ""}`}>
                  {r.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
