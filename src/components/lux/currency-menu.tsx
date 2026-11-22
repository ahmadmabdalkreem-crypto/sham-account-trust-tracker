import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { CURRENCIES, type CurrencyCode } from "@/lib/currency";

/** قائمة اختيار العملة (ليرة / دولار / يورو) بحركة فتح ناعمة. */
export function CurrencyMenu({ value, onChange }: { value: CurrencyCode; onChange: (c: CurrencyCode) => void }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = CURRENCIES.find((c) => c.code === value)!;

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label="اختيار العملة"
        onClick={() => setOpen((o) => !o)}
        className="lux-glass inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-sm font-bold transition hover:border-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span className="hidden size-6 place-items-center rounded-full bg-accent/15 text-xs text-accent sm:grid" dir="ltr">{current.code === "SYP" ? "ل" : current.symbol}</span>
        <span dir="ltr">{current.code}</span>
        <ChevronDown className={`size-4 text-muted-foreground transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <ul
        id={listId}
        role="listbox"
        aria-label="العملات"
        data-open={open}
        className="lux-menu lux-glass absolute left-0 top-[calc(100%+0.5rem)] z-50 w-52 overflow-hidden rounded-2xl bg-popover/95 p-1.5"
      >
        {CURRENCIES.map((c) => {
          const active = c.code === value;
          return (
            <li key={c.code} role="option" aria-selected={active}>
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                onClick={() => { onChange(c.code); setOpen(false); }}
                className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${active ? "bg-primary/15 text-primary" : "text-foreground hover:bg-secondary"}`}
              >
                <span className="grid size-8 place-items-center rounded-full bg-secondary text-sm font-bold" dir="ltr">{c.symbol}</span>
                <span className="flex-1 text-right">
                  <span className="block font-bold" dir="ltr">{c.code}</span>
                  <span className="block text-xs text-muted-foreground">{c.name}</span>
                </span>
                {active && <Check className="size-4" />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
