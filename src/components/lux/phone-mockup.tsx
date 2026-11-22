import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Bell, Eye, EyeOff, RefreshCw, ShieldCheck } from "lucide-react";
import shamLogo from "@/assets/sham-login-logo.webp";
import {
  CURRENCIES, DEMO_BALANCE_SYP, formatMoney, fromSyp, type CurrencyCode, type Rates,
} from "@/lib/currency";

const TX = [
  { t: "تحويل وارد", d: "اليوم", amount: 320, incoming: true },
  { t: "شحن رصيد", d: "أمس", amount: 150, incoming: true },
  { t: "تحويل صادر", d: "الأحد", amount: 85, incoming: false },
];

/** هاتف توضيحي يتغير رصيده وعملياته فور تغيير العملة. */
export function PhoneMockup({ currency, rates, onCycle }: { currency: CurrencyCode; rates: Rates; onCycle: () => void }) {
  const [hidden, setHidden] = useState(false);
  const rateLine = currency === "SYP" ? null : `1 ${currency} = ${(currency === "USD" ? rates.usd : rates.eur).toLocaleString("en-US", { maximumFractionDigits: 0 })} SYP`;

  return (
    <div className="lux-phone-float mx-auto w-[17.5rem] sm:w-[19rem]">
      <div className="lux-phone">
        <div className="lux-phone-screen min-h-[33rem] px-4 pb-5 pt-9">
          <span className="lux-phone-notch" aria-hidden />
          <div className="flex items-center justify-between">
            <span className="grid size-9 place-items-center rounded-full border border-border bg-secondary text-muted-foreground"><Bell className="size-4" /></span>
            <span className="flex items-center gap-1.5 text-sm font-bold">
              <img src={shamLogo} width={20} height={24} alt="" className="h-6 w-auto" />
              شام كاش
            </span>
            <span className="grid size-9 place-items-center rounded-full border border-accent/40 bg-accent/10 text-accent"><ShieldCheck className="size-4" /></span>
          </div>

          <div className="mt-6 rounded-2xl border border-border bg-secondary p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">إجمالي الرصيد</p>
              <button
                type="button"
                onClick={() => setHidden((h) => !h)}
                aria-label={hidden ? "إظهار الرصيد" : "إخفاء الرصيد"}
                aria-pressed={hidden}
                className="grid size-8 place-items-center rounded-full text-muted-foreground transition hover:bg-secondary hover:text-foreground"
              >
                {hidden ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
              </button>
            </div>
            <p
              key={`${currency}-${hidden}`}
              dir="ltr"
              aria-live="polite"
              className="lux-bal-flash lux-heading mt-1 min-h-10 text-right text-3xl font-bold tracking-normal"
            >
              {hidden ? "••••••" : formatMoney(fromSyp(DEMO_BALANCE_SYP, currency, rates), currency)}
            </p>
            <p className="mt-1 min-h-4 text-[11px] text-muted-foreground" dir="ltr">{rateLine ?? "الليرة السورية الجديدة"}</p>
          </div>

          <div className="mt-3 flex gap-1.5" role="group" aria-label="العملة المعروضة">
            {CURRENCIES.map((c) => (
              <span
                key={c.code}
                aria-current={c.code === currency}
                className={`flex-1 rounded-full border py-1 text-center text-[11px] font-bold transition-colors duration-300 ${c.code === currency ? "border-primary/50 bg-primary/20 text-primary" : "border-border text-muted-foreground"}`}
                dir="ltr"
              >
                {c.code}
              </span>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
            <span className="flex flex-col items-center gap-1 rounded-xl border border-border bg-secondary py-2.5 text-destructive"><ArrowDownLeft className="size-4" />استلام</span>
            <span className="flex flex-col items-center gap-1 rounded-xl border border-border bg-secondary py-2.5 text-primary"><ArrowUpRight className="size-4" />إرسال</span>
            <button type="button" onClick={onCycle} aria-label="تبديل العملة" className="flex flex-col items-center gap-1 rounded-xl border border-accent/40 bg-accent/10 py-2.5 text-accent transition active:scale-95">
              <RefreshCw className="size-4" />تبديل
            </button>
          </div>

          <p className="mb-2 mt-5 text-xs font-bold text-muted-foreground">آخر العمليات</p>
          <ul className="space-y-2">
            {TX.map((x) => (
              <li key={x.t} className="flex items-center justify-between rounded-xl border border-border bg-secondary px-3 py-2">
                <span className="flex items-center gap-2.5">
                  <span className={`grid size-8 place-items-center rounded-full ${x.incoming ? "bg-primary/15 text-primary" : "bg-destructive/15 text-destructive"}`}>
                    {x.incoming ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
                  </span>
                  <span>
                    <span className="block text-xs font-bold">{x.t}</span>
                    <span className="block text-[10px] text-muted-foreground">{x.d}</span>
                  </span>
                </span>
                <span key={currency} dir="ltr" className={`lux-bal-flash text-xs font-bold ${x.incoming ? "text-primary" : "text-foreground"}`}>
                  {x.incoming ? "+" : "−"}{hidden ? "••••" : formatMoney(fromSyp(x.amount, currency, rates), currency)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
