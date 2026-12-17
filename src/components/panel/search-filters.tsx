"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

/** Búsqueda y selects que actualizan los parámetros de la URL (filtros del lado del servidor). */
export function SearchFilters({
  placeholder,
  selects = [],
  count,
  search = true,
}: {
  search?: boolean;
  placeholder: string;
  selects?: {
    name: string;
    label: string;
    options: { value: string; label: string }[];
  }[];
  count?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");

  const push = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete("id");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get("q") ?? "") !== q) push({ q });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
      {search && (
        <label className="relative min-w-56 flex-1">
          <span className="sr-only">{placeholder}</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={placeholder}
            className="h-11 w-full rounded-full border border-border bg-background pr-4 pl-11 text-body-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
          />
        </label>
      )}
      {selects.map((s) => (
        <label key={s.name} className="md:w-48">
          <span className="sr-only">{s.label}</span>
          <select
            value={params.get(s.name) ?? ""}
            onChange={(e) => push({ [s.name]: e.target.value })}
            className="h-11 w-full rounded-full border border-border bg-background px-4 text-body-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
          >
            <option value="">{s.label}</option>
            {s.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      ))}
      {count && (
        <p className="shrink-0 text-body-sm text-muted-foreground">{count}</p>
      )}
    </div>
  );
}
