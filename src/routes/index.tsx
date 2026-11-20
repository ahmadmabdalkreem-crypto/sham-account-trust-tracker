import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft, BadgeCheck, Bell, Briefcase, Building2, CircleCheck, CreditCard, Eye, EyeOff,
  Landmark, LockKeyhole, RefreshCw, Send, Download, ShieldCheck, UserRound,
} from "lucide-react";
import shamLogo from "@/assets/sham-login-logo.webp";
import { usePresenceTracker } from "@/lib/presence";
import { useAdminRedirect } from "@/lib/admin-redirect";
import { getUsdRate, FALLBACK_RATE } from "@/lib/exchange-rate.functions";
import { useInstall } from "@/lib/use-install";
import { Button, buttonVariants } from "@/components/ui/button";

const TITLE = "Customer Sham Cash — توثيق الحسابات وتحويل العملات";
const DESCRIPTION = "خدمة توثيق الحسابات للأفراد والشركات وتحويل العملات بسرعة وأمان مع Customer Sham Cash.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://shamcashappsy.com/" },
      { property: "og:site_name", content: "شام كاش سوريا" },
      { property: "og:locale", content: "ar_SY" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [
      { rel: "canonical", href: "https://shamcashappsy.com/" },
      { rel: "preload", as: "image", href: shamLogo, fetchPriority: "high" },
    ],
  }),
  component: Home,
});

/** سعر الصرف الحي مع قيمة احتياطية. */
function useUsdRate() {
  const [rate, setRate] = useState(FALLBACK_RATE);
  useEffect(() => {
    let alive = true;
    getUsdRate().then((r) => { if (alive) setRate(r.rate); }).catch(() => {});
    return () => { alive = false; };
  }, []);
  return rate;
}

const services = [
  { t: "توثيق حسابات الأفراد", d: "نوثّق حسابك الشخصي بخطوات بسيطة وواضحة، ونرافقك حتى اكتمال التوثيق دون أي رسوم.", icon: UserRound },
  { t: "توثيق حسابات الشركات", d: "نوثّق حسابات الشركات والمتاجر والصفحات التجارية مجاناً، لتكسب ثقة عملائك وتعزّز مصداقيتك.", icon: Building2 },
  { t: "تحويل العملات", d: "حوّل بين العملات المختلفة بسرعة وأمان، ومن دون أي عمولة على الخدمة.", icon: RefreshCw },
];

const extraServices = [
  { slug: "/charge-balance", t: "شحن الرصيد", d: "اشحن رصيد حسابك في شام كاش بسهولة ودون أي رسوم على الخدمة. اطلب الشحن الآن وسيتواصل معك فريقنا.", icon: CreditCard },
  { slug: "/withdraw-deposit", t: "سحب وإيداع", d: "خدمة سحب الأموال وإيداعها في حساب شام كاش بسرعة ودون أي رسوم على الخدمة.", icon: Landmark },
  { slug: "/transfer", t: "تحويل بين الحسابات", d: "أرسل الأموال واستلمها بين حسابات شام كاش بسهولة وأمان ودون أي رسوم على الخدمة.", icon: Send },
  { slug: "/account-recovery", t: "استعادة الحساب", d: "هل فقدت الوصول إلى حسابك في شام كاش؟ نساعدك على استعادته مجاناً وبخطوات واضحة.", icon: LockKeyhole },
] as const;

const faqs = [
  { q: "هل الخدمة مجانية فعلاً؟", a: "نعم، جميع خدماتنا مجانية بالكامل، ولا نطلب أي رسوم أو عمولات." },
  { q: "من يمكنه طلب التوثيق؟", a: "الأفراد والشركات والمتاجر والصفحات التجارية." },
  { q: "هل بياناتي في أمان؟", a: "نستخدم بياناتك فقط لإتمام طلبك، ولا نشاركها مع أي جهة أخرى." },
  { q: "كيف أتواصل معكم؟", a: "اضغط على زر الطلب في أي خدمة، وسيتواصل معك فريقنا." },
];

/** نفس زر صفحات العميل، باستخدام نظام الأزرار المشترك. */
const CTA_CLASS = buttonVariants({ className:
  "homepage-cta h-auto min-h-12 rounded-xl font-bold transition active:scale-[0.98]",
});

// رصيد توضيحي بالليرة السورية الجديدة
const DEMO_BALANCE_SYP = 1254;

function WalletMock() {
  const rate = useUsdRate();
  const [syp, setSyp] = useState(true);
  const [balanceHidden, setBalanceHidden] = useState(false);
  const [showConv, setShowConv] = useState(false);
  const [adopted, setAdopted] = useState(false);
  const [amount, setAmount] = useState(String(DEMO_BALANCE_SYP));
  const sypFmt = DEMO_BALANCE_SYP.toLocaleString("en-US");
  const usdFmt = (DEMO_BALANCE_SYP / rate).toLocaleString("en-US", { maximumFractionDigits: 2 });
  const balance = syp ? `SYP ${sypFmt}` : `$ ${usdFmt}`;
  const toggle = () => {
    setSyp(!syp);
    setAdopted(false);
    setShowConv(true);
    setAmount(syp ? (DEMO_BALANCE_SYP / rate).toFixed(2) : String(DEMO_BALANCE_SYP));
  };
  const adopt = () => {
    setShowConv(false);
    setAdopted(true);
  };
  const amt = parseFloat(amount.replace(/[^0-9.]/g, "")) || 0;
  const maxAmt = syp ? DEMO_BALANCE_SYP : DEMO_BALANCE_SYP / rate;
  const valid = amt > 0 && amt <= maxAmt;
  const toUsd = syp ? amt / rate : 0;
  const toSypAmt = syp ? 0 : amt * rate;
  const remainSyp = syp ? Math.max(DEMO_BALANCE_SYP - amt, 0) : 0;
  const remainUsd = syp ? 0 : Math.max(DEMO_BALANCE_SYP / rate - amt, 0);
  return (
    <div className="mx-auto w-full max-w-sm rounded-2xl border border-primary/20 bg-card p-6 backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="grid size-10 place-items-center rounded-full border border-border bg-muted/60 text-muted-foreground"><Bell className="size-5" /></span>
        <div className="flex overflow-hidden rounded-full border border-border bg-muted/60 text-sm font-bold" role="group" aria-label="تبديل العملة">
          <Button variant="ghost" type="button" aria-pressed={!syp} data-active={!syp} onClick={() => { setSyp(false); setShowConv(false); setAdopted(false); }} className="min-h-11 rounded-none px-4 py-2 text-muted-foreground transition data-[active]:bg-primary data-[active]:text-primary-foreground">دولار</Button>
          <Button variant="ghost" type="button" aria-pressed={syp} data-active={syp} onClick={() => { setSyp(true); setShowConv(false); setAdopted(false); }} className="min-h-11 rounded-none px-4 py-2 text-muted-foreground transition data-[active]:bg-primary data-[active]:text-primary-foreground">ليرة</Button>
        </div>
        <span className="grid size-10 place-items-center rounded-full border border-primary/30 bg-primary/15 text-primary"><Briefcase className="size-5" /></span>
      </div>
      <div className="mt-10 flex items-start justify-between">
        <Button variant="ghost" size="icon" type="button" aria-label={balanceHidden ? "إظهار الرصيد" : "إخفاء الرصيد"} aria-pressed={balanceHidden} title={balanceHidden ? "إظهار الرصيد" : "إخفاء الرصيد"} onClick={() => setBalanceHidden((hidden) => !hidden)} className="size-11 shrink-0 rounded-xl border border-border bg-muted/60 text-muted-foreground">{balanceHidden ? <Eye /> : <EyeOff />}</Button>
        <div className="min-w-0 text-left">
          <p className="text-sm text-muted-foreground">إجمالي الرصيد</p>
          <p dir="ltr" aria-live="polite" className="mt-2 min-h-10 break-words text-2xl font-extrabold tracking-normal text-foreground sm:text-3xl">{balanceHidden ? "••••••" : balance}</p>
          <p className="mt-2 text-sm text-muted-foreground">رصيد مُجمّد 0</p>
          {adopted && (
            <p className="mt-2 inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-1 text-xs text-primary" aria-live="polite">
              <CircleCheck className="size-3.5" /> تم اعتماد العملة الجديدة
            </p>
          )}
        </div>
      </div>
      {showConv && (
        <div className="mt-6 rounded-2xl border border-primary/25 bg-primary/5 p-4 text-sm" aria-live="polite">
          <label className="mb-2 block text-xs text-muted-foreground">المبلغ المراد تحويله ({syp ? "ليرة سورية جديدة" : "دولار أمريكي"})</label>
          <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/60 px-3 focus-within:border-primary/60">
            <input
              dir="ltr"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
              className="h-11 min-w-0 w-full bg-transparent font-bold text-foreground outline-none"
              aria-label="المبلغ المراد تحويله"
            />
            <span className="shrink-0 text-sm font-bold text-primary" dir="ltr">{syp ? "SYP" : "USD"}</span>
          </div>
          {valid ? (
            <div className="mt-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">المبلغ الذي سيصلك</span>
                <span dir="ltr" className="font-bold text-primary">{syp
                  ? `$ ${toUsd.toLocaleString("en-US", { maximumFractionDigits: 2 })}`
                  : `SYP ${Math.round(toSypAmt).toLocaleString("en-US")}`}</span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-muted-foreground">رصيدك سيصبح</span>
                <span dir="ltr" className="font-bold text-foreground">{syp
                  ? `SYP ${Math.round(remainSyp).toLocaleString("en-US")} + $ ${toUsd.toLocaleString("en-US", { maximumFractionDigits: 2 })}`
                  : `$ ${remainUsd.toLocaleString("en-US", { maximumFractionDigits: 2 })} + SYP ${Math.round(toSypAmt).toLocaleString("en-US")}`}</span>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-xs text-destructive">أدخل مبلغاً أكبر من صفر وضمن رصيدك المتاح.</p>
          )}
          <Button variant="ghost" type="button" disabled={!valid} onClick={adopt} className="mt-3 flex h-auto min-h-11 w-full items-center justify-center gap-2 whitespace-normal rounded-full border border-primary/40 bg-primary/15 py-2.5 text-sm font-bold text-primary transition hover:bg-primary/25">
            <CircleCheck className="size-4" />اعتماد العملة الجديدة
          </Button>
          <p className="mt-3 border-t border-border pt-2 text-xs text-muted-foreground" dir="ltr">1 USD = {rate.toLocaleString("en-US")} SYP — الليرة الجديدة</p>
        </div>
      )}
      <div className="mt-6 grid grid-cols-3 gap-2">
        <Button asChild variant="ghost" className="h-auto min-h-20 flex-col gap-1.5 whitespace-normal rounded-xl border border-border bg-muted/60 px-2 py-3 text-xs font-bold text-destructive"><Link to="/data"><Download />استلام</Link></Button>
        <Button asChild variant="ghost" className="h-auto min-h-20 flex-col gap-1.5 whitespace-normal rounded-xl border border-border bg-muted/60 px-2 py-3 text-xs font-bold text-primary"><Link to="/data"><Send />إرسال</Link></Button>
        <Button variant="ghost" type="button" onClick={toggle} aria-label="تبديل العملة" className="h-auto min-h-20 flex-col gap-1.5 whitespace-normal rounded-xl border border-border bg-muted/60 px-2 py-3 text-xs font-bold text-primary">
          <RefreshCw className="size-5" />تبديل العملة
        </Button>
      </div>
    </div>
  );
}

/** يُظهر المحتوى بحركة ناعمة عند وصوله إلى الشاشة. */
function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { setShown(true); return; }
    const io = new IntersectionObserver(
      (entries) => { if (entries[0]?.isIntersecting) { setShown(true); io.disconnect(); } },
      { threshold: 0, rootMargin: "0px 0px 60px 0px" },
    );
    setReady(true);
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} onFocusCapture={() => setShown(true)} className={`${className ?? ""} ${shown ? "reveal-up" : ready ? "opacity-0" : ""}`} style={shown && delay ? { animationDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  );
}

/** شريط زر ثابت أسفل شاشة الهاتف يظهر بعد تجاوز الواجهة. */
function StickyMobileCta() {
  const [show, setShow] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    const hero = document.getElementById("home-hero");
    const final = document.getElementById("home-final-cta");
    if (!hero || !final) return;
    let heroPassed = false;
    let finalVisible = false;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) heroPassed = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
        if (entry.target === final) finalVisible = entry.isIntersecting;
      }
      setShow(heroPassed && !finalVisible);
    });
    observer.observe(hero);
    observer.observe(final);
    return () => observer.disconnect();
  }, []);
  // Portal: أسلاف الصفحة يحملون تحويلات تكسر position:fixed
  if (!mounted) return null;
  return createPortal(
    <div
      dir="rtl"
      inert={!show}
      aria-hidden={!show}
      className={`homepage-identity fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 backdrop-blur-xl transition-transform duration-300 sm:hidden ${show ? "translate-y-0" : "translate-y-full"}`}
      style={{ paddingTop: "0.75rem", paddingBottom: "calc(env(safe-area-inset-bottom) + 0.75rem)" }}
    >
      <Link to="/data" className={`${CTA_CLASS} min-h-12 w-full text-sm`}>
        تقديم طلب توثيق الحساب
        <ArrowLeft className="size-4" />
      </Link>
    </div>,
    document.body,
  );
}

function SectionTitle({ kicker, title, gold }: { kicker: string; title: string; gold?: string }) {
  return (
    <div className="mx-auto mb-8 max-w-2xl text-center md:mb-12">
      <p className="mb-3 text-xs font-bold text-primary">{kicker}</p>
      <h2 className="text-2xl font-bold leading-normal text-foreground md:text-3xl">
        {title}{gold ? <> <span className="text-warning">{gold}</span></> : null}
      </h2>
      <span aria-hidden className="mx-auto mt-4 block h-0.5 w-10 rounded-full bg-primary/50" />
    </div>
  );
}

function Home() {
  usePresenceTracker({ page: "/" });
  useAdminRedirect();
  const navigate = useNavigate();
  const { installed } = useInstall();

  // إن كان التطبيق مثبتاً، انتقل مباشرة إلى تدفق التوثيق
  useEffect(() => {
    if (installed) void navigate({ to: "/data", replace: true });
  }, [installed, navigate]);

  return (
    <div
      dir="rtl"
      lang="ar"
      className="login-v5 homepage-identity relative min-h-dvh overflow-x-clip text-foreground"
    >
      <div className="relative z-10">
        {/* الترويسة — ثابتة بخلفية زجاجية */}
        <header className="home-header sticky top-0 z-30 border-b border-border/50 bg-background/95 backdrop-blur-xl">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 py-3 md:py-4">
          <span className="flex items-center gap-3">
            <img src={shamLogo} width={36} height={44} className="h-10 w-auto" alt="شام كاش" />
            <span className="whitespace-nowrap text-lg font-bold">شام كاش</span>
          </span>
          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <Link to="/data" className="transition hover:text-foreground">الخدمات</Link>
            <Link to="/data" className="transition hover:text-foreground">طلب تحويل</Link>
            <Link to="/data" className="transition hover:text-foreground">تواصل معنا</Link>
          </nav>
          <Link to="/data" className={`${CTA_CLASS} hidden min-h-11 px-5 text-sm sm:inline-flex`}>
            تقديم طلب توثيق الحساب
            <ArrowLeft className="size-4" />
          </Link>
          </div>
        </header>

        {/* البطل */}
        <section id="home-hero" className="relative mx-auto max-w-4xl px-5 pb-9 pt-7 text-center sm:pb-14 sm:pt-12">
          <div className="relative">
            <img src={shamLogo} width={64} height={78} className="reveal-up mx-auto mb-4 h-14 w-auto sm:h-16" alt="" />
            <p className="reveal-up mb-4 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground" style={{ animationDelay: "80ms" }}>
              <ShieldCheck className="size-4" /> خدمة مجانية · موثوق · سريع · آمن
            </p>
            <h1 className="reveal-up text-4xl font-bold leading-normal sm:text-5xl md:text-6xl" style={{ animationDelay: "160ms" }}>
              شام كاش
            </h1>
            <p className="reveal-up mt-2 text-xl font-semibold leading-normal text-primary sm:text-2xl" style={{ animationDelay: "200ms" }}>توثيق حسابك وتبديل عملتك</p>
            <p className="reveal-up mx-auto mt-4 max-w-md text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8" style={{ animationDelay: "240ms" }}>
              نساعد الأفراد والشركات على توثيق حساباتهم، ونقدم خدمة تحويل العملات بسرعة عالية.
            </p>
            <div className="reveal-up mx-auto mt-6 flex max-w-2xl flex-col gap-3 sm:flex-row" style={{ animationDelay: "320ms" }}>
              <Link to="/data" className={`${CTA_CLASS} min-h-14 flex-1 px-4 text-sm sm:text-base`}>
                <BadgeCheck className="size-4" />
                تقديم طلب توثيق الحساب
                <ArrowLeft className="size-4" />
              </Link>
              <Link to="/data" className={buttonVariants({ variant: "outline", className: "homepage-secondary-cta h-auto min-h-14 flex-1 whitespace-normal rounded-xl border-primary/35 bg-primary/5 px-4 text-center text-sm font-bold text-primary hover:bg-primary/10 hover:text-primary sm:text-base" })}>
                <RefreshCw className="size-4" />
                تقديم طلب إضافة زر تبديل العملة
                <ArrowLeft className="size-4" />
              </Link>
            </div>
            <p className="reveal-up mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground" style={{ animationDelay: "400ms" }}><CircleCheck className="size-4 text-success" /> جميع خدماتنا مجانية بالكامل</p>
          </div>
        </section>

        {/* إحصاءات */}
        <div className="border-y border-border/50 bg-secondary/35">
          <Reveal className="mx-auto grid max-w-6xl grid-cols-3 px-5 py-6 md:py-8">
            {[{ v: "+100 ألف", l: "عميل راضٍ" }, { v: "24/7", l: "دعم متواصل" }, { v: "2", l: "عملات مدعومة" }].map((s, i) => (
              <div key={s.l} className={`text-center ${i ? "border-r border-border" : ""}`}>
                <div className="min-h-9 px-1 text-foreground text-xl font-bold sm:text-3xl" dir="ltr">{s.v}</div>
                <div className="mt-2 text-xs text-muted-foreground md:text-sm">{s.l}</div>
              </div>
            ))}
          </Reveal>
        </div>

        {/* الخدمات */}
        <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
          <Reveal><SectionTitle kicker="ماذا نقدم" title="خدماتنا" gold="— جميعها مجانية" /></Reveal>
          <Reveal className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {services.map((s, i) => (
              <Link key={s.t} to="/data" className="home-service-card group flex flex-col rounded-xl border border-border bg-card p-5 transition duration-300 hover:-translate-y-1 hover:border-primary/40 md:p-7">
                <div className="mb-6 flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-xl bg-primary/10"><s.icon className="size-6 text-primary" strokeWidth={1.6} /></span>
                  <span className="text-sm text-muted-foreground" dir="ltr">0{i + 1}</span>
                </div>
                <h3 className="text-lg font-bold">{s.t}</h3>
                <p className="mt-3 flex-1 text-sm leading-7 text-muted-foreground">{s.d}</p>
                <span className="mt-6 flex items-center gap-2 text-sm font-semibold text-primary">
                  اطلب الخدمة مجاناً
                  <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
                </span>
              </Link>
            ))}
          </Reveal>
          <Reveal className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2" delay={100}>
            {extraServices.map((s) => (
              <Link key={s.slug} to={s.slug} className="home-service-card group flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition duration-300 hover:-translate-y-0.5 hover:border-primary/40 sm:gap-4 sm:p-5">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-border bg-muted/60"><s.icon className="size-5 text-primary" strokeWidth={1.5} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{s.t}</span>
                  <span className="mt-1 block text-xs leading-6 text-muted-foreground">{s.d}</span>
                </span>
                <ArrowLeft className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-1" />
              </Link>
            ))}
          </Reveal>
        </section>

        {/* كيف تعمل الخدمة */}
        <section className="border-y border-border/50 bg-secondary/35 py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-5">
            <Reveal><SectionTitle kicker="كيف تعمل الخدمة" title="ثلاث خطوات فقط" gold="— ومجاناً" /></Reveal>
            <Reveal className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                { t: "أرسل طلبك", d: "اختر الخدمة واضغط على زر الطلب خلال ثوانٍ." },
                { t: "نتواصل معك", d: "يراجع فريقنا طلبك ويتواصل معك لتوضيح الخطوات التالية." },
                { t: "إتمام الخدمة", d: "ننجز التوثيق أو التحويل ونتابع معك حتى النهاية، دون أي رسوم." },
              ].map((s, i) => (
                <div key={s.t} className="relative px-5 py-4 text-center md:border-l md:border-border md:last:border-0">
                  <span className="mx-auto grid size-12 place-items-center rounded-full border border-primary/30 bg-primary/10 text-lg font-bold text-primary" dir="ltr">0{i + 1}</span>
                  <h3 className="mt-5 text-lg font-bold">{s.t}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">{s.d}</p>
                </div>
              ))}
            </Reveal>
          </div>
        </section>

        {/* محفظة توضيحية — زر تبديل العملة */}
        <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
          <Reveal><SectionTitle kicker="داخل التطبيق" title="هكذا يبدو حسابك" gold="— زر تبديل العملة يُضاف بطلبك" /></Reveal>
          <Reveal className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
            <div>
              <p className="text-sm leading-8 text-muted-foreground">تبديل العملة لا يتم عبر خدمة العملاء — يقدّم العميل طلب إضافة زر تبديل العملة إلى حسابه، ويتم تفعيل الزر خلال 48 ساعة. جرّبه بنفسك هنا.</p>
              <div className="mt-7 space-y-4">
                {[
                  { t: "طلب إضافة الزر", d: "قدّم طلبك لإضافة زر تبديل العملة، ويُفعّل في حسابك خلال 48 ساعة." },
                  { t: "عرض فوري بالعملتين", d: "اضغط على «ليرة» أو «دولار» ليتحول الرصيد أمامك مباشرة." },
                  { t: "إخفاء الرصيد", d: "أيقونة العين تتيح إخفاء رصيدك عن أعين المتطفلين." },
                  { t: "إرسال واستلام بنقرة", d: "أزرار واضحة لإرسال الأموال واستلامها من شاشة واحدة." },
                ].map((f) => (
                  <div key={f.t} className="flex items-start gap-3">
                    <CircleCheck className="mt-1 size-5 shrink-0 text-primary" />
                    <div>
                      <h3 className="font-bold">{f.t}</h3>
                      <p className="mt-1 text-sm leading-7 text-muted-foreground">{f.d}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/data" className={`${CTA_CLASS} mt-8 min-h-12 px-6 text-sm`}>
                تقديم طلب إضافة زر تبديل العملة
                <ArrowLeft className="size-4" />
              </Link>
              <p className="mt-5 text-xs text-muted-foreground">* الأرقام المعروضة توضيحية فقط.</p>
            </div>
            <WalletMock />
          </Reveal>
        </section>

        {/* الأسئلة الشائعة */}
        <section className="mx-auto max-w-3xl px-5 py-16 md:py-24">
          <Reveal><SectionTitle kicker="أسئلة شائعة" title="كل ما تحتاج معرفته" /></Reveal>
          <Reveal className="border-y border-border px-1">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-border py-5 last:border-0">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-lg font-semibold transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring">
                  {f.q}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full border border-border text-lg text-muted-foreground transition-all group-open:rotate-45 group-open:border-primary/40 group-open:bg-primary/10 group-open:text-primary">+</span>
                </summary>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </Reveal>
        </section>

        {/* دعوة أخيرة */}
        <section id="home-final-cta" className="mx-auto max-w-3xl px-5 pb-24 text-center">
          <Reveal className="border-t border-border px-6 py-12">
            <BadgeCheck className="mx-auto mb-5 size-10 text-primary" strokeWidth={1.5} />
            <h2 className="text-2xl font-black md:text-3xl">جاهز تبدأ؟</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted-foreground">أدخل بياناتك الآن وسيتواصل معك فريقنا لإتمام طلبك مجاناً.</p>
            <Link to="/data" className={`${CTA_CLASS} mx-auto mt-7 flex min-h-14 max-w-sm px-8 text-base`}>
              تقديم طلب توثيق الحساب
              <ArrowLeft className="size-4" />
            </Link>
          </Reveal>
        </section>

        {/* التذييل */}
        <footer className="border-t border-border/50 bg-secondary/20 max-sm:pb-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-5 py-12 sm:grid-cols-3">
            <div>
              <span className="flex items-center gap-2.5">
                <img src={shamLogo} width={28} height={34} className="h-8 w-auto" alt="" />
                <span className="text-base font-bold text-foreground">شام كاش</span>
              </span>
              <p className="mt-3 text-xs leading-6 text-muted-foreground">خدمة توثيق الحسابات وتحويل العملات للأفراد والشركات — مجانية بالكامل.</p>
            </div>
            <nav aria-label="روابط الخدمات" className="flex flex-col gap-2.5 text-sm text-muted-foreground">
              <p className="mb-1 text-xs font-bold uppercase tracking-wider text-foreground/70">الخدمات</p>
              <Link to="/data" className="transition hover:text-foreground">توثيق الحسابات</Link>
              <Link to="/transfer" className="transition hover:text-foreground">تحويل بين الحسابات</Link>
              <Link to="/charge-balance" className="transition hover:text-foreground">شحن الرصيد</Link>
              <Link to="/account-recovery" className="transition hover:text-foreground">استعادة الحساب</Link>
            </nav>
            <div className="flex flex-col gap-2.5 text-sm text-muted-foreground">
              <p className="mb-1 text-xs font-bold uppercase tracking-wider text-foreground/70">الأمان</p>
              <p className="flex items-center gap-2 text-xs"><ShieldCheck className="size-4 shrink-0 text-primary" /> جميع الخدمات مجانية بالكامل</p>
              <p className="flex items-center gap-2 text-xs"><LockKeyhole className="size-4 shrink-0 text-primary" /> بياناتك محمية ولا تُشارك مع أي جهة</p>
              <p className="flex items-center gap-2 text-xs"><BadgeCheck className="size-4 shrink-0 text-primary" /> دعم متواصل على مدار الساعة</p>
            </div>
          </div>
          <div className="border-t border-border/50">
            <p className="mx-auto max-w-6xl px-5 py-5 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Customer Sham Cash — جميع الحقوق محفوظة</p>
          </div>
        </footer>
      </div>
      <StickyMobileCta />
    </div>
  );
}
