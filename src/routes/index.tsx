import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle, BadgeCheck, Building2, CheckCircle2, Clock, CreditCard, Download, Headphones,
  Landmark, LockKeyhole, Menu, RefreshCw, Send, ShieldCheck, Smartphone, Sparkles, UserRound, X, Zap,
} from "lucide-react";
import shamLogo from "@/assets/sham-login-logo.webp";
import shareImage from "@/assets/shamcash-share.jpg.asset.json";
import { usePresenceTracker } from "@/lib/presence";
import { useAdminRedirect } from "@/lib/admin-redirect";
import { useInstall } from "@/lib/use-install";
import { APK, APK_UNAVAILABLE_EVENT, handleApkClick, scrollToId } from "@/lib/apk";
import { CURRENCIES, useRates, type CurrencyCode } from "@/lib/currency";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { logSubmission } from "@/lib/submissions";
import { Reveal, CountUp } from "@/components/lux/reveal";
import { CurrencyMenu } from "@/components/lux/currency-menu";
import { PhoneMockup } from "@/components/lux/phone-mockup";

const TITLE = "تطبيق شام كاش متوفر الآن — توثيق الحساب وتحويل العملات";
const DESCRIPTION = "حمّل تطبيق شام كاش (APK) ووثّق حسابك بسهولة وسرعة، وحوّل بين الليرة والدولار واليورو بأمان وبدون رسوم.";
const SHARE_IMAGE_URL = new URL(shareImage.url, "https://officsyria.com").href;

const JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "MobileApplication",
  name: "شام كاش",
  operatingSystem: "Android",
  applicationCategory: "FinanceApplication",
  inLanguage: "ar",
  url: "https://shamcashappsy.com/",
  description: DESCRIPTION,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://officsyria.com/" },
      { property: "og:image", content: SHARE_IMAGE_URL },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "شام كاش — تحميل التطبيق، أحدث نسخة" },
      { property: "og:site_name", content: "شام كاش سوريا" },
      { property: "og:locale", content: "ar_SY" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: SHARE_IMAGE_URL },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [
      { rel: "canonical", href: "https://officsyria.com/" },
      { rel: "preload", as: "image", href: shamLogo, fetchPriority: "high" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@500;600;700&family=Tajawal:wght@400;500;700;800&display=swap",
      },
    ],
    scripts: [{ type: "application/ld+json", children: JSON_LD }],
  }),
  component: Home,
});

const NAV = [
  { id: "why", label: "لماذا شام كاش" },
  { id: "features", label: "المزايا" },
  { id: "how", label: "كيف نعمل" },
  { id: "download", label: "التحميل" },
  { id: "contact", label: "تواصل معنا" },
];

const STATS = [
  { node: <CountUp to={100} prefix="+" suffix="k" />, label: "عميل" },
  { node: <span dir="ltr">24/7</span>, label: "دعم" },
  { node: <CountUp to={0} suffix="%" />, label: "رسوم" },
  { node: <CountUp to={99.9} decimals={1} suffix="%" />, label: "وقت تشغيل" },
];

const WHY = [
  { icon: Zap, t: "بلا رسوم إطلاقاً", d: "جميع خدماتنا مجانية بالكامل، من التوثيق حتى تحويل العملات، دون عمولات خفية." },
  { icon: ShieldCheck, t: "أمان بمستوى مصرفي", d: "نستخدم بياناتك فقط لإتمام طلبك، ولا نشاركها مع أي جهة أخرى." },
  { icon: Clock, t: "سرعة في التنفيذ", d: "توثيق وتحويل بخطوات قليلة وواضحة، وتتابع طلبك حتى اكتماله." },
  { icon: Headphones, t: "دعم على مدار الساعة", d: "فريقنا حاضر على مدار الساعة للإجابة عن أسئلتك ومرافقتك في كل خطوة." },
];

const MAIN_SERVICES = [
  { icon: UserRound, t: "توثيق حسابات الأفراد", d: "نوثّق حسابك الشخصي بخطوات بسيطة وواضحة، ونرافقك حتى اكتمال التوثيق دون أي رسوم." },
  { icon: Building2, t: "توثيق حسابات الشركات", d: "نوثّق حسابات الشركات والمتاجر والصفحات التجارية مجاناً، لتكسب ثقة عملائك وتعزّز مصداقيتك." },
  { icon: RefreshCw, t: "تحويل العملات", d: "حوّل بين الليرة والدولار واليورو بسرعة وأمان، ومن دون أي عمولة على الخدمة." },
];

const MORE_SERVICES = [
  { icon: CreditCard, t: "شحن الرصيد", d: "اشحن رصيد حسابك بسهولة ودون أي رسوم على الخدمة." },
  { icon: Landmark, t: "سحب وإيداع", d: "سحب الأموال وإيداعها في حساب شام كاش بسرعة ودون رسوم." },
  { icon: Send, t: "تحويل بين الحسابات", d: "أرسل الأموال واستلمها بين الحسابات بسهولة وأمان." },
  { icon: LockKeyhole, t: "استعادة الحساب", d: "فقدت الوصول إلى حسابك؟ نساعدك على استعادته مجاناً." },
];

const STEPS = [
  { icon: Download, t: "تحميل APK", d: "حمّل ملف التطبيق من هذا الموقع الرسمي وثبّته على جهازك خلال دقيقة." },
  { icon: BadgeCheck, t: "توثيق الحساب بسهولة", d: "افتح التطبيق واتبع خطوات التوثيق الواضحة ليصبح حسابك موثّقاً." },
  { icon: Send, t: "ابدأ التحويل", d: "حوّل واستلم الأموال وبدّل بين العملات بنقرة واحدة وبدون رسوم." },
];

const REQUIREMENTS = [
  "نظام Android 8.0 أو أحدث",
  "مساحة فارغة لا تقل عن 100 ميجابايت",
  "اتصال بالإنترنت أثناء التثبيت والاستخدام",
  "السماح بالتثبيت من مصدر خارجي لمرة واحدة",
];

/** زر تحميل APK — يحمّل الملف إن توفر الرابط، وإلا يرشد الزائر إلى قسم التحميل. */
const deviceKind = () => (typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop");

let lastApkClick = 0;
function ApkButton({ className = "", label = "حمّل التطبيق (APK)", pulse = false, onAfterClick, placement = "other" }: { className?: string; label?: string; pulse?: boolean; onAfterClick?: () => void; placement?: string }) {
  const props = APK.url ? { href: APK.url, download: "ShamCash.apk" } : { href: "#download" };
  return (
    <a {...props} onClick={(e) => { window.__lovableEvents?.track?.("project.apk_download_clicked", { placement, device: deviceKind(), direct: Boolean(APK.url) }); const now = Date.now(); if (APK.url && now - lastApkClick < 4000) { e.preventDefault(); return; } lastApkClick = now; const direct = handleApkClick(e); if (!direct) { onAfterClick?.(); return; } toast.success("بدأ تنزيل شام كاش", { id: "apk", description: `الإصدار ${APK.version} · ${APK.size} — افتح الملف من الإشعارات أو مجلد التنزيلات ثم اضغط «تثبيت».`, duration: 7000 }); }} className={`lux-btn lux-btn--primary ${pulse ? "lux-pulse" : ""} ${className}`}>
      <Download aria-hidden />
      {label}
    </a>
  );
}

function SectionTitle({ kicker, title, gold }: { kicker: string; title: string; gold?: string }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
      <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
        <Sparkles className="size-3.5" aria-hidden />{kicker}
      </p>
      <h2 className="text-3xl font-bold leading-snug md:text-4xl">
        {title}{gold ? <> <span className="lux-gold-text">{gold}</span></> : null}
      </h2>
      <span aria-hidden className="lux-divider mx-auto mt-5 block w-40" />
    </div>
  );
}

function Header({ currency, onCurrency }: { currency: CurrencyCode; onCurrency: (c: CurrencyCode) => void }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", onKey); };
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    window.setTimeout(() => scrollToId(id), open ? 220 : 0);
  };

  return (
    <header className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors duration-300 ${scrolled ? "border-border bg-background/80" : "border-transparent bg-background/30"}`}>
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="flex items-center gap-2.5" aria-label="شام كاش — أعلى الصفحة">
          <img src={shamLogo} width={36} height={44} className="h-9 w-auto" alt="" />
          <span className="lux-heading whitespace-nowrap text-xl font-bold">شام كاش</span>
        </a>

        <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} onClick={go(n.id)} className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground">{n.label}</a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <CurrencyMenu value={currency} onChange={onCurrency} />
          <span className="hidden sm:block"><ApkButton placement="header" label="تحميل APK" className="min-h-11 px-5 text-sm" /></span>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="فتح القائمة"
            aria-expanded={open}
            className="lux-glass grid size-11 place-items-center rounded-full transition hover:border-accent/50 lg:hidden"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </div>

      {mounted && createPortal(
        <div dir="rtl" className="lux-home-portal lg:hidden" inert={!open} aria-hidden={!open}>
          <div data-open={open} onClick={() => setOpen(false)} className="lux-scrim fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
          <aside
            data-open={open}
            role="dialog"
            aria-modal="true"
            aria-label="القائمة"
            className="lux-home lux-drawer fixed inset-y-0 right-0 z-50 flex w-[82%] max-w-sm flex-col border-l border-border p-5"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2.5">
                <img src={shamLogo} width={32} height={40} className="h-9 w-auto" alt="" />
                <span className="lux-heading text-xl font-bold">شام كاش</span>
              </span>
              <button type="button" onClick={() => setOpen(false)} aria-label="إغلاق القائمة" className="lux-glass grid size-11 place-items-center rounded-full"><X className="size-5" /></button>
            </div>
            <span aria-hidden className="lux-divider my-5 block" />
            <nav aria-label="القائمة" className="flex flex-col gap-1">
              {NAV.map((n, i) => (
                <a key={n.id} href={`#${n.id}`} onClick={go(n.id)} className="flex min-h-12 items-center justify-between rounded-xl px-4 text-base font-medium transition hover:bg-secondary">
                  {n.label}
                  <span className="text-xs text-muted-foreground" dir="ltr">0{i + 1}</span>
                </a>
              ))}
            </nav>
            <div className="mt-auto pt-6">
              <ApkButton placement="mobile_menu" label="تحميل APK" className="lux-btn--lg w-full" onAfterClick={() => setOpen(false)} />
            </div>
          </aside>
        </div>,
        document.body,
      )}
    </header>
  );
}

/** شريط تحميل ثابت أسفل شاشة الجوال بعد تجاوز واجهة الصفحة. */
function StickyApkBar() {
  const [show, setShow] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    const hero = document.getElementById("top");
    const dl = document.getElementById("download");
    if (!hero || !dl) return;
    let heroPassed = false;
    let dlVisible = false;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hero) heroPassed = !e.isIntersecting && e.boundingClientRect.bottom <= 0;
        if (e.target === dl) dlVisible = e.isIntersecting;
      }
      setShow(heroPassed && !dlVisible);
    });
    io.observe(hero);
    io.observe(dl);
    return () => io.disconnect();
  }, []);
  if (!mounted) return null;
  return createPortal(
    <div
      dir="rtl"
      inert={!show}
      aria-hidden={!show}
      className={`lux-home fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/85 px-4 backdrop-blur-xl transition-transform duration-300 sm:hidden ${show ? "translate-y-0" : "translate-y-full"}`}
      style={{ paddingTop: "0.75rem", paddingBottom: "calc(env(safe-area-inset-bottom) + 0.75rem)", backgroundImage: "none" }}
    >
      <ApkButton placement="sticky_bar" className="w-full" />
    </div>,
    document.body,
  );
}

function DownloadSection() {
  const [notice, setNotice] = useState(false);
  useEffect(() => {
    let t: number | undefined;
    const on = () => { setNotice(true); window.clearTimeout(t); t = window.setTimeout(() => setNotice(false), 8000); };
    window.addEventListener(APK_UNAVAILABLE_EVENT, on);
    return () => { window.removeEventListener(APK_UNAVAILABLE_EVENT, on); window.clearTimeout(t); };
  }, []);

  return (
    <section id="download" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
      <Reveal><SectionTitle kicker="التحميل" title="حمّل تطبيق شام كاش" gold="الآن" /></Reveal>
      <Reveal>
        <div className="lux-glass relative overflow-hidden rounded-[2rem] p-4 sm:p-10">
          <span aria-hidden className="lux-glow -left-20 -top-20 size-72 bg-primary/25" />
          <span aria-hidden className="lux-glow -bottom-24 -right-16 size-72 bg-accent/15" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
            <div className="text-center lg:text-right">
              <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-accent/10 ring-1 ring-accent/40 lg:mx-0"><Smartphone className="size-8 text-accent" aria-hidden /></span>
              <h3 className="mt-5 text-2xl font-bold sm:text-3xl">تطبيق شام كاش للأندرويد</h3>
              <p className="mt-3 text-sm leading-8 text-muted-foreground sm:text-base">ملف التثبيت الرسمي من الموقع مباشرة — آمن، سريع، وبدون أي رسوم.</p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start" dir="rtl">
                <span className="rounded-full border border-border bg-secondary px-4 py-1.5 text-sm font-bold">الإصدار <span dir="ltr" className="text-accent">v{APK.version}</span></span>
                <span className="rounded-full border border-border bg-secondary px-4 py-1.5 text-sm font-bold">الحجم <span dir="ltr" className="text-accent">{APK.size}</span></span>
                <span className="rounded-full border border-border bg-secondary px-4 py-1.5 text-sm font-bold" dir="ltr">{APK.android}</span>
              </div>
              <ApkButton placement="download_section" pulse className="lux-btn--xl mt-6 w-full sm:w-auto sm:min-w-[22rem]" label="تحميل APK" />
              <p role="status" aria-live="polite" className={`text-sm text-accent ${notice ? "mt-4" : "h-0 overflow-hidden"} transition-opacity duration-300 ${notice ? "opacity-100" : "opacity-0"}`}>
                {notice ? "رابط التحميل قيد التجهيز وسيتوفر هنا خلال وقت قصير." : ""}
              </p>
              <div className="mt-6 rounded-2xl border border-primary/30 bg-primary/5 p-4 text-right sm:p-5">
                <h4 className="lux-heading flex items-center gap-2 text-base font-bold"><CheckCircle2 className="size-5 text-primary" aria-hidden />بعد التحميل: ثبّت التطبيق في 4 خطوات</h4>
                <ol className="mt-4">
                  {INSTALL_STEPS.map((step, i) => (
                    <li key={step.t} onClick={() => window.__lovableEvents?.track?.("project.install_step_tapped", { step: i + 1, device: deviceKind() })} className="relative flex cursor-pointer gap-3 pb-4 last:pb-0">
                      {i < INSTALL_STEPS.length - 1 && <span aria-hidden className="absolute right-[0.95rem] top-9 bottom-0 w-px bg-primary/30" />}
                      <span aria-hidden className="relative grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span>
                      <div className="pt-0.5">
                        <p className="text-[0.95rem] font-bold leading-7">{step.t}</p>
                        <p className="text-sm leading-7 text-muted-foreground">{step.d}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-border bg-secondary/60 p-5">
                <h4 className="lux-heading flex items-center gap-2 text-base font-bold"><CheckCircle2 className="size-5 text-primary" aria-hidden />متطلبات التشغيل</h4>
                <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
                  {REQUIREMENTS.map((r) => (
                    <li key={r} className="flex items-start gap-2.5"><span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />{r}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-accent/35 bg-accent/10 p-5">
                <h4 className="lux-heading flex items-center gap-2 text-base font-bold text-accent"><AlertTriangle className="size-5" aria-hidden />تنبيه أمني</h4>
                <p className="mt-2 text-sm leading-7 text-foreground/90">حمّل التطبيق من هذا الموقع الرسمي فقط. لا تشارك كلمة المرور أو رمز التحقق مع أي شخص، فلن يطلبهما منك فريقنا أبداً.</p>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

const INSTALL_STEPS = [
  { t: "افتح الملف", d: "بعد انتهاء التحميل افتح ملف shamcash.apk من الإشعارات أو من مجلد التنزيلات." },
  { t: "اسمح بالتثبيت", d: "إذا ظهرت رسالة «مصادر غير معروفة» اضغط «الإعدادات» ثم فعّل «السماح من هذا المصدر»." },
  { t: "اضغط تثبيت", d: "ارجع إلى الملف واضغط «تثبيت» وانتظر حتى ينتهي خلال ثوانٍ." },
  { t: "افتح التطبيق", d: "اضغط «فتح» وابدأ بتوثيق حسابك." },
];

function ContactSection() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    const p = phone.trim();
    const m = message.trim();
    if (n.length < 2) return setError("اكتب اسمك (حرفان على الأقل).");
    if (p && !/^[0-9+\s()-]{6,20}$/.test(p)) return setError("رقم الهاتف غير صالح.");
    if (m.length < 5) return setError("اكتب رسالتك (5 أحرف على الأقل).");
    setError("");
    setState("sending");
    try {
      await logSubmission("customer_info", { source: "homepage_contact", name: n, phone: p || null, message: m });
      setState("sent");
      setName(""); setPhone(""); setMessage("");
    } catch {
      setState("idle");
      setError("تعذّر إرسال رسالتك. حاول مرة أخرى.");
    }
  };

  return (
    <section id="contact" className="mx-auto max-w-3xl px-4 pb-24 sm:px-6">
      <Reveal><SectionTitle kicker="تواصل معنا" title="يسعدنا" gold="سماعك" /></Reveal>
      <Reveal>
        <form onSubmit={submit} noValidate className="lux-glass space-y-4 rounded-[1.75rem] p-6 sm:p-8">
          {state === "sent" ? (
            <div role="status" className="py-8 text-center">
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-primary/15 ring-1 ring-primary/40"><CheckCircle2 className="size-8 text-primary" aria-hidden /></span>
              <h3 className="mt-4 text-xl font-bold">وصلتنا رسالتك</h3>
              <p className="mt-2 text-sm text-muted-foreground">سنتواصل معك في أقرب وقت.</p>
              <button type="button" onClick={() => setState("idle")} className="lux-btn lux-btn--ghost mt-6 min-h-11 px-6 text-sm">إرسال رسالة أخرى</button>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  <span className="mb-2 block text-muted-foreground">الاسم</span>
                  <input className="lux-field" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="name" placeholder="اسمك الكريم" />
                </label>
                <label className="block text-sm font-medium">
                  <span className="mb-2 block text-muted-foreground">رقم الهاتف <span className="text-xs">(اختياري)</span></span>
                  <input className="lux-field" dir="ltr" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} autoComplete="tel" placeholder="+963 ..." />
                </label>
              </div>
              <label className="block text-sm font-medium">
                <span className="mb-2 block text-muted-foreground">رسالتك</span>
                <textarea className="lux-field min-h-32 resize-y leading-7" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={800} placeholder="كيف نستطيع مساعدتك؟" />
              </label>
              <p role="alert" className={`min-h-5 text-sm text-destructive ${error ? "" : "hidden"}`}>{error}</p>
              <button type="submit" disabled={state === "sending"} className="lux-btn lux-btn--primary lux-btn--lg w-full disabled:opacity-60">
                <Send aria-hidden />{state === "sending" ? "جارٍ الإرسال…" : "إرسال الرسالة"}
              </button>
            </>
          )}
        </form>
      </Reveal>
    </section>
  );
}

function Home() {
  usePresenceTracker({ page: "/" });
  useAdminRedirect();
  const navigate = useNavigate();
  const { installed } = useInstall();
  // يبدأ تنزيل التطبيق تلقائياً عند دخول الزائر (مرة واحدة لكل جلسة، وليس داخل المعاينة).
  useEffect(() => {
    if (!APK.url || installed || window.self !== window.top) return;
    try { if (sessionStorage.getItem("apk-auto")) return; sessionStorage.setItem("apk-auto", "1"); } catch { /* ignore */ }
    const t = window.setTimeout(() => {
      lastApkClick = Date.now();
      window.__lovableEvents?.track?.("project.apk_download_clicked", { placement: "auto_on_visit", device: deviceKind(), direct: true });
      const a = document.createElement("a");
      a.href = APK.url; a.download = "ShamCash.apk"; document.body.appendChild(a); a.click(); a.remove();
      toast.success("بدأ تنزيل شام كاش", { id: "apk", description: `الإصدار ${APK.version} · ${APK.size} — افتح الملف من الإشعارات أو مجلد التنزيلات ثم اضغط «تثبيت».`, duration: 7000 });
    }, 800);
    return () => window.clearTimeout(t);
  }, [installed]);
  const rates = useRates();
  const [currency, setCurrency] = useState<CurrencyCode>("SYP");

  // إن كان التطبيق مثبتاً، انتقل مباشرة إلى تدفق التوثيق
  useEffect(() => {
    if (installed) void navigate({ to: "/data", replace: true });
  }, [installed, navigate]);

  const cycle = () => {
    const i = CURRENCIES.findIndex((c) => c.code === currency);
    setCurrency(CURRENCIES[(i + 1) % CURRENCIES.length]!.code);
  };

  return (
    <div dir="rtl" lang="ar" className="lux-home relative min-h-dvh overflow-x-clip">
      <Header currency={currency} onCurrency={setCurrency} />

      <main>
        {/* البطل */}
        <section id="top" className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:pb-24 lg:pt-16">
          <div className="text-center lg:text-right">
            <p className="lux-reveal-hero mx-auto inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-2 text-sm font-bold text-primary lg:mx-0" style={{ animation: "reveal-up 0.7s both" }}>
              <BadgeCheck className="size-4" aria-hidden />وثّق حسابك الآن بكل سهولة وسرعة
            </p>
            <h1 className="mt-6 text-4xl font-bold leading-[1.35] sm:text-5xl lg:text-6xl" style={{ animation: "reveal-up 0.7s 0.1s both" }}>
              تطبيق <span className="lux-gold-text whitespace-nowrap">شام كاش</span> متوفر الآن
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg lg:mx-0" style={{ animation: "reveal-up 0.7s 0.2s both" }}>
              وثّق حسابك وبدّل بين الليرة والدولار واليورو في تطبيق واحد آمن وسريع، وبدون أي رسوم.
            </p>
            <div className="mt-8 flex flex-col items-stretch gap-3 sm:items-center lg:items-start" style={{ animation: "reveal-up 0.7s 0.3s both" }}>
              <ApkButton placement="hero" label="تحميل شام كاش أحدث نسخة" className="lux-btn--xl lux-btn--royal w-full sm:w-auto sm:min-w-[22rem]" pulse />
              <p className="text-center text-xs text-muted-foreground lg:text-start">أندرويد · تحميل مباشر وآمن من الموقع الرسمي</p>
              <div className="mt-2 grid w-full gap-2 sm:w-auto sm:grid-cols-2">
                <Link to="/data" className="lux-btn lux-btn--request lux-btn--sm">
                  <BadgeCheck aria-hidden />تقديم طلب توثيق الحساب
                </Link>
                <Link to="/data" className="lux-btn lux-btn--request lux-btn--sm">
                  <RefreshCw aria-hidden />تقديم طلب إضافة زر تبديل العملة
                </Link>
              </div>
            </div>
            <p className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground lg:justify-start" style={{ animation: "reveal-up 0.7s 0.4s both" }}>
              <LockKeyhole className="size-4 text-accent" aria-hidden />حمّل من الموقع الرسمي فقط
            </p>
          </div>

          <div className="relative" style={{ animation: "reveal-up 0.9s 0.2s both" }}>
            <span aria-hidden className="lux-glow left-1/2 top-1/2 size-80 -translate-x-1/2 -translate-y-1/2 bg-primary/25" />
            <span aria-hidden className="lux-glow bottom-0 right-4 size-48 bg-accent/20" />
            <PhoneMockup currency={currency} rates={rates} onCycle={cycle} />
          </div>
        </section>

        {/* الإحصاءات */}
        <Reveal className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="lux-glass grid grid-cols-2 gap-y-6 rounded-3xl px-4 py-7 md:grid-cols-4">
            {STATS.map((s, i) => (
              <div key={s.label} className={`text-center ${i % 2 ? "border-r border-border" : ""} ${i > 0 ? "md:border-r md:border-border" : ""} ${i === 0 ? "md:border-r-0" : ""}`}>
                <div className="lux-heading lux-gold-text text-3xl font-bold md:text-4xl">{s.node}</div>
                <div className="mt-1.5 text-sm text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </Reveal>

        {/* لماذا شام كاش */}
        <section id="why" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <Reveal><SectionTitle kicker="لماذا شام كاش" title="ثقة وأمان" gold="بلا تعقيد" /></Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((w, i) => (
              <Reveal key={w.t} delay={i * 90} className="h-full">
                <article className="lux-glass lux-card h-full p-6">
                  <span className="lux-icon-tile"><w.icon className="size-6" strokeWidth={1.6} aria-hidden /></span>
                  <h3 className="mt-5 text-lg font-bold">{w.t}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{w.d}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* المزايا الرئيسية */}
        <section id="features" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 md:pb-28">
          <Reveal><SectionTitle kicker="المزايا الرئيسية" title="خدماتنا" gold="— جميعها مجانية" /></Reveal>
          <div className="grid gap-4 md:grid-cols-3">
            {MAIN_SERVICES.map((s, i) => (
              <Reveal key={s.t} delay={i * 90} className="h-full">
                <article className="lux-glass lux-card flex h-full flex-col p-7">
                  <div className="flex items-center justify-between">
                    <span className="lux-icon-tile lux-icon-tile--gold"><s.icon className="size-6" strokeWidth={1.6} aria-hidden /></span>
                    <span className="text-sm text-muted-foreground" dir="ltr">0{i + 1}</span>
                  </div>
                  <h3 className="mt-6 text-xl font-bold">{s.t}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">{s.d}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MORE_SERVICES.map((s, i) => (
              <Reveal key={s.t} delay={i * 70} className="h-full">
                <article className="lux-glass lux-card flex h-full items-start gap-3 p-5">
                  <span className="lux-icon-tile size-11 shrink-0"><s.icon className="size-5" strokeWidth={1.6} aria-hidden /></span>
                  <div>
                    <h3 className="font-bold">{s.t}</h3>
                    <p className="mt-1.5 text-xs leading-6 text-muted-foreground">{s.d}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* كيفية العمل */}
        <section id="how" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 md:pb-28">
          <Reveal><SectionTitle kicker="كيف نعمل" title="ثلاث خطوات" gold="فقط" /></Reveal>
          <div className="relative grid gap-4 md:grid-cols-3">
            <span aria-hidden className="absolute inset-x-[16%] top-14 hidden h-px bg-gradient-to-l from-transparent via-accent/50 to-transparent md:block" />
            {STEPS.map((s, i) => (
              <Reveal key={s.t} delay={i * 120} className="h-full">
                <article className="lux-glass lux-card relative h-full p-7 text-center">
                  <span className="lux-heading mx-auto grid size-14 place-items-center rounded-full bg-background text-xl font-bold text-accent ring-1 ring-accent/50" dir="ltr">{i + 1}</span>
                  <span className="lux-icon-tile mx-auto mt-5"><s.icon className="size-6" strokeWidth={1.6} aria-hidden /></span>
                  <h3 className="mt-4 text-lg font-bold">{s.t}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{s.d}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <div className="mx-auto -mt-8 mb-20 grid max-w-3xl gap-3 px-4 sm:grid-cols-2 sm:px-6 md:mb-28">
          <Link to="/data" className="lux-btn lux-btn--request lux-btn--lg">
            <BadgeCheck aria-hidden />تقديم طلب توثيق الحساب
          </Link>
          <Link to="/data" className="lux-btn lux-btn--request lux-btn--lg">
            <RefreshCw aria-hidden />تقديم طلب إضافة زر تبديل العملة
          </Link>
        </div>

        <DownloadSection />
        <ContactSection />
      </main>
      <Toaster position="top-center" richColors dir="rtl" />

      <footer className="border-t border-border">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6">
          <div>
            <span className="flex items-center gap-2.5">
              <img src={shamLogo} width={28} height={34} className="h-8 w-auto" alt="" loading="lazy" />
              <span className="lux-heading text-lg font-bold">شام كاش</span>
            </span>
            <p className="mt-3 text-xs leading-6 text-muted-foreground">توثيق الحسابات وتحويل العملات للأفراد والشركات — مجاناً وبأمان.</p>
          </div>
          <nav aria-label="روابط التذييل" className="flex flex-col gap-2.5 text-sm text-muted-foreground">
            <p className="mb-1 text-xs font-bold text-foreground/70">الأقسام</p>
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={(e) => { e.preventDefault(); scrollToId(n.id); }} className="w-fit transition hover:text-accent">{n.label}</a>
            ))}
          </nav>
          <div className="flex flex-col gap-2.5 text-xs text-muted-foreground">
            <p className="mb-1 text-xs font-bold text-foreground/70">الأمان</p>
            <p className="flex items-center gap-2"><ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden />جميع الخدمات مجانية بالكامل</p>
            <p className="flex items-center gap-2"><LockKeyhole className="size-4 shrink-0 text-primary" aria-hidden />بياناتك محمية ولا تُشارك مع أي جهة</p>
            <p className="flex items-center gap-2"><Headphones className="size-4 shrink-0 text-primary" aria-hidden />دعم متواصل على مدار الساعة</p>
          </div>
        </div>
        <div className="border-t border-border">
          <p className="mx-auto max-w-6xl px-4 py-5 text-center text-xs text-muted-foreground max-sm:pb-24">© {new Date().getFullYear()} شام كاش — جميع الحقوق محفوظة</p>
        </div>
      </footer>
      <StickyApkBar />
    </div>
  );
}
