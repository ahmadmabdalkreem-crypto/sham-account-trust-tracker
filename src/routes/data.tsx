import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { User, Phone, ChevronRight, ShieldCheck, CheckCircle2 } from "lucide-react";
import { HomeShapes } from "@/components/home-shapes";
import shamLogo from "@/assets/sham-login-logo.webp";
import { usePresenceTracker } from "@/lib/presence";
import { useAdminRedirect } from "@/lib/admin-redirect";
import { usePersistedField } from "@/lib/form-memory";
import { ErrorAlert } from "@/components/error-alert";

export const Route = createFileRoute("/data")({
  ssr: false,
  head: () => ({
    links: [{ rel: "preload", as: "image", href: shamLogo, fetchPriority: "high" }],
    meta: [
      { name: "robots", content: "noindex, nofollow" },
      { title: "بياناتك | شام كاش" },
      {
        name: "description",
        content: "أدخل اسمك ورقم هاتفك للمتابعة إلى تسجيل الدخول في بوابة شام كاش.",
      },
      { property: "og:title", content: "بياناتك — بوابة خدمات شام كاش" },
      {
        property: "og:description",
        content: "أدخل اسمك الكامل ورقم هاتفك للمتابعة إلى تسجيل الدخول.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ClientDataPage,
});

const fieldClass = "app-field " +
  "w-full rounded-[1.75rem] login-field py-5 pr-14 pl-12 text-base font-medium text-white outline-none transition-colors placeholder:text-white/55 focus:bg-white/[0.12] focus:ring-2 focus:ring-[oklch(0.72_0.13_235)]/40";

function ClientDataPage() {
  usePresenceTracker({ page: "/data" });
  useAdminRedirect();
  const navigate = useNavigate();

  const [name, setName] = usePersistedField("sham_name");
  const [phone, setPhone] = usePersistedField("sham_phone");
  const nameRef = useRef<HTMLInputElement | null>(null);
  const phoneRef = useRef<HTMLInputElement | null>(null);

  const [error, setError] = useState<{ title: string; message: string; hint?: string } | null>(null);
  const [errField, setErrField] = useState<"name" | "phone" | null>(null);
  const [missing, setMissing] = useState<{ name: boolean; phone: boolean }>({ name: false, phone: false });

  // صحة فورية أثناء الكتابة
  const nameValid = name.trim().length >= 3;
  const phoneDigits = phone.replace(/\D/g, "");
  const phoneValid = /^9\d{8}$/.test(phoneDigits);
  const formReady = nameValid && phoneValid;

  // تركيز تلقائي على أول حقل فارغ
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (!name) nameRef.current?.focus();
      else if (!phone) phoneRef.current?.focus();
    }, 250);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setErrField(null);

    const nameEmpty = !name.trim();
    const phoneEmpty = !phone.trim();
    if (nameEmpty || phoneEmpty) {
      setMissing({ name: nameEmpty, phone: phoneEmpty });
      if (nameEmpty) nameRef.current?.focus({ preventScroll: true });
      else phoneRef.current?.focus({ preventScroll: true });
      return;
    }
    setMissing({ name: false, phone: false });

    if (name.trim().length < 3) {
      setErrField("name");
      setError({
        title: "الاسم قصير جداً",
        message: "أدخل اسمك الكامل كما هو مسجّل في تطبيق شام كاش.",
        hint: "الاسم يجب ألا يقل عن 3 أحرف.",
      });
      nameRef.current?.focus({ preventScroll: true });
      nameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const digits = phone.replace(/\D/g, "");
    if (!/^9\d{8}$/.test(digits)) {
      setErrField("phone");
      setError({
        title: "رقم الهاتف غير صحيح",
        message: "أدخل رقم هاتفك السوري المكوّن من 9 أرقام ويبدأ بـ 9.",
        hint: "مثال: 9xx xxx xxx — بدون الصفر الأول وبدون رمز الدولة.",
      });
      phoneRef.current?.focus({ preventScroll: true });
      phoneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    try {
      window.localStorage.setItem("sham_name", name.trim());
      window.localStorage.setItem("sham_phone", digits);
    } catch { /* ignore */ }

    void navigate({ to: "/auth" });
  };

  return (
    <div dir="rtl" className="login-v5 relative flex min-h-dvh flex-col overflow-hidden px-5 pb-10 pt-[max(1rem,env(safe-area-inset-top))]">
      <div aria-hidden className="home-v3 pointer-events-none !absolute inset-0 !z-0 overflow-hidden !bg-transparent">
        <HomeShapes />
      </div>
      <div className="relative z-10 flex w-full max-w-sm flex-1 flex-col self-center">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="رجوع" className="flex size-11 items-center justify-center rounded-full text-white/70 active:scale-95">
            <ChevronRight className="size-6" />
          </Link>
          <span className="trust-pill text-white/70">الموقع الرسمي</span>
        </div>

        <img src={shamLogo} alt="شام كاش" fetchPriority="high" decoding="async" className="login-logo mx-auto mt-10 h-28 w-auto drop-shadow-[0_18px_40px_rgba(74,144,226,0.45)] sm:mt-14 sm:h-32" />

        <h1 className="login-title mt-12 text-right text-3xl font-black text-white sm:mt-14">بياناتك</h1>
        <p className="mt-2 text-right text-sm leading-6 text-white/60">
          أدخل اسمك ورقم هاتفك للمتابعة إلى تسجيل الدخول.
        </p>

        {error ? (
          <div className="mt-5">
            <ErrorAlert title={error.title} message={error.message} hint={error.hint} />
          </div>
        ) : null}

        <form onSubmit={submit} className="mt-6 grid w-full gap-4">
          <label className="relative block">
            <User fill="currentColor" strokeWidth={1.5} className="login-icon pointer-events-none absolute top-1/2 right-5 z-10 size-6 -translate-y-1/2" />
            <input
              ref={nameRef}
              className={`${fieldClass} ${errField === "name" ? "field-error" : ""} ${missing.name ? "field-missing" : ""}`}
              type="text"
              style={{ textAlign: "right" }}
              autoComplete="name"
              maxLength={120}
              value={name}
              onChange={(e) => { setName(e.target.value); if (errField === "name") { setErrField(null); setError(null); } if (missing.name) setMissing((m) => ({ ...m, name: false })); }}
              placeholder="الاسم الكامل"
              aria-invalid={errField === "name" || missing.name}
            />
            {nameValid ? (
              <CheckCircle2 className="pointer-events-none absolute top-1/2 left-5 z-10 size-5 -translate-y-1/2 text-success" aria-hidden />
            ) : null}
          </label>
          {missing.name ? <p className="field-required-msg -mt-2">هذا الحقل مطلوب</p> : (errField === "name" && error ? <p className="field-error-msg -mt-2">{error.message}</p> : null)}

          <label className="relative block">
            <Phone fill="currentColor" strokeWidth={1.5} className="login-icon pointer-events-none absolute top-1/2 right-5 z-10 size-6 -translate-y-1/2" />
            <input
              ref={phoneRef}
              className={`${fieldClass} !pl-20 ${errField === "phone" ? "field-error" : ""} ${missing.phone ? "field-missing" : ""}`}
              type="tel"
              style={{ textAlign: "right" }}
              dir="ltr"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              value={phone}
              onChange={(e) => { setPhone(e.target.value.replace(/\D/g, "").slice(0, 9)); if (errField === "phone") { setErrField(null); setError(null); } if (missing.phone) setMissing((m) => ({ ...m, phone: false })); }}
              placeholder="9xx xxx xxx"
              aria-invalid={errField === "phone" || missing.phone}
            />
            <span className="pointer-events-none absolute top-1/2 left-5 z-10 flex -translate-y-1/2 items-center gap-1.5 text-base font-bold text-white/70" dir="ltr">
              {phoneValid ? <CheckCircle2 className="size-5 text-success" aria-hidden /> : null}
              +963
            </span>
          </label>
          {phoneDigits.length > 0 && !phoneValid ? (
            <p className="-mt-2 text-xs text-white/50" aria-live="polite">
              {phoneDigits.length}/9 أرقام — يجب أن يبدأ الرقم بـ 9
            </p>
          ) : null}
          {missing.phone ? <p className="field-required-msg -mt-2">هذا الحقل مطلوب</p> : (errField === "phone" && error ? <p className="field-error-msg -mt-2">{error.message}</p> : null)}

          <p className="flex items-center justify-center gap-2 text-center text-xs leading-5 text-white/55">
            <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden />
            نستخدم هذه البيانات فقط للتواصل بخصوص طلب التوثيق.
          </p>

          <button
            type="submit"
            aria-disabled={!formReady}
            className={`login-cta mt-1 inline-flex min-h-14 items-center justify-center rounded-2xl px-5 text-lg font-bold text-white transition active:scale-[0.98] ${formReady ? "" : "opacity-60"}`}
          >
            متابعة إلى تسجيل الدخول
          </button>
        </form>

        <div className="mt-auto flex flex-col items-center gap-2 pt-12">
          <span className="text-[11px] font-bold tracking-[0.3em] text-white/35">POWERED BY</span>
          <img src={shamLogo} alt="" aria-hidden loading="lazy" decoding="async" className="h-8 w-auto opacity-25 grayscale" />
          <span className="text-xs font-semibold tracking-[0.2em] text-white/30">V 3.0.2</span>
        </div>
      </div>
    </div>
  );
}
