"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

type SearchResult = { kind: "Task" | "Material"; title: string; detail: string; href: string };
type Found = { query: string; results: SearchResult[]; total: number; error: string | null };

/**
 * The header search box (Dashboard, Chat, New project). Typing searches the open project's
 * tasks and materials (GET /search); picking a result opens Schedule or Procurement with
 * the search filled in. Enter opens the highlighted result.
 */
export function HeaderSearch({
  placeholder,
  groupClassName,
  inputClassName,
}: {
  placeholder?: string;
  groupClassName: string;
  inputClassName: string;
}) {
  const router = useRouter();
  const listId = useId();
  const groupRef = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  // The last answer from /search, tagged with the query it answers. Results only show while
  // that query is still what's typed, so nothing needs resetting when the box changes.
  const [found, setFound] = useState<Found | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const query = q.trim();
  const current = found && found.query === query ? found : null;
  const results = current?.results ?? [];
  const total = current?.total ?? 0;
  const error = current?.error ?? null;
  const loading = query.length > 0 && !current;

  // Debounced fetch as you type.
  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/search?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        const data = await response.json();
        setFound({
          query,
          results: data.results ?? [],
          total: data.total ?? 0,
          error: response.ok ? null : (data.error ?? "Search isn't available right now."),
        });
        setActive(0);
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          setFound({ query, results: [], total: 0, error: "Search isn't available right now." });
        }
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  // Close on an outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (groupRef.current && !groupRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  function go(result: SearchResult | undefined) {
    if (!result) return;
    setOpen(false);
    router.push(result.href);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, Math.max(0, results.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const showPanel = open && query.length > 0;

  return (
    // The InputGroup is position: relative, so the results panel hangs off it without
    // changing the header layout.
    <InputGroup ref={groupRef} className={groupClassName}>
        <InputGroupAddon className="p-0">
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            className="size-[13.85px] text-muted-foreground dark:text-[#a3aaad]"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          role="combobox"
          aria-label="Search"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showPanel && results[active] ? `${listId}-${active}` : undefined}
          placeholder={placeholder}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={inputClassName}
        />

      {showPanel ? (
        <div className="absolute top-[calc(100%+6px)] -left-[1.5px] z-40 w-[calc(100%+3px)] min-w-[320px] cursor-auto overflow-hidden rounded-[18px] border-[1.5px] border-[#d6dfdf] bg-white text-[13px] text-ink shadow-[0_18px_40px_rgba(23,42,44,0.18)] dark:border-[#2e3538] dark:bg-[#20262a] dark:text-[#f5f5f2]">
          <ul id={listId} role="listbox" aria-label="Search results" className="flex max-h-[360px] flex-col overflow-y-auto p-1.5">
            {results.map((r, i) => (
              <li
                key={`${r.kind}-${r.title}`}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onPointerEnter={() => setActive(i)}
                onClick={() => go(r)}
                className={`flex cursor-pointer items-start gap-3 rounded-[12px] px-3 py-2 ${i === active ? "bg-[#f0f5f5] dark:bg-[#151b1d]" : ""}`}
              >
                <span className="mt-px flex-none rounded-full bg-teal-50 px-2 py-px text-[11px] font-semibold text-teal-800 dark:bg-teal-900 dark:text-[#c2d3d4]">
                  {r.kind}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-semibold">{r.title}</span>
                  <span className="truncate text-[12px] text-ink-muted dark:text-[#a3aaad]">{r.detail}</span>
                </span>
              </li>
            ))}
          </ul>
          {!results.length ? (
            <p className="px-4 py-3 text-ink-muted dark:text-[#a3aaad]">
              {loading ? "Searching…" : error ?? `No tasks or materials match “${q.trim()}”.`}
            </p>
          ) : total > results.length ? (
            <p className="border-t border-[#e0e8e8] px-4 py-2 text-[12px] text-ink-muted dark:border-[#2e3538] dark:text-[#a3aaad]">
              Showing {results.length} of {total}. Keep typing to narrow it down.
            </p>
          ) : null}
        </div>
      ) : null}
    </InputGroup>
  );
}
