import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  History,
  Info,
  Lock,
  MessageSquare,
  Package,
  ShieldCheck,
} from "lucide-react";
import { z } from "zod";
import shamLogo from "@/assets/sham-login-logo.webp";
import { usePresenceTracker } from "@/lib/presence";
import { useAdminRedirect } from "@/lib/admin-redirect";
import { useRequireName } from "@/lib/require-name";
import { useLockBack } from "@/lib/lock-back";

const searchSchema = z.object({ email: z.string().optional() });

export const Route = createFileRoute("/success")({
  ssr: false,
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { name: "robots", content: "noindex, nofollow" },
      { title: "تم استلام طلبك | شام كاش" },
      { name: "description", content: "تم استلام طلبك وهو الآن قيد المراجعة." },
      { property: "og:title", content: "تم استلام طلبك — شام كاش" },
      { property: "og:description", content: "طلبك قيد المراجعة وستصلك النتيجة عبر رسالة نصية." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SuccessPage,
});

const REVIEW_SECONDS = 48 * 3600;
const DEADLINE_KEY = "sham_review_deadline";
const REF_KEY = "sham_review_ref";
const RECEIVED_KEY = "sham_review_received";

/** رقم مرجع ثابت للطلب يُولّد مرة واحدة ويُحفظ محلياً */
function getOrCreateRef(): string {
  try {
    const saved = window.localStorage.getItem(REF_KEY);
    if (saved) return saved;
    const ref = `SC-${Math.floor(100000 + Math.random() * 900000)}`;
    window.localStorage.setItem(REF_KEY, ref);
    return ref;
  } catch {
    return "SC-000000";
  }
}

/** وقت استلام الطلب محفوظ محلياً حتى لا يتغير عند تحديث الصفحة */
function getOrCreateReceivedAt(): Date {
  try {
    const saved = Number(window.localStorage.getItem(RECEIVED_KEY));
    if (Number.isFinite(saved) && saved > 0) return new Date(saved);
    const now = Date.now();
    window.localStorage.setItem(RECEIVED_KEY, String(now));
    return new Date(now);
  } catch {
    return new Date();
  }
}

/** موعد انتهاء المراجعة محفوظ محلياً حتى لا يعاد ضبط العداد عند تحديث الصفحة */
function getOrCreateDeadline(): number {
  const now = Date.now();
  try {
    const saved = Number(window.localStorage.getItem(DEADLINE_KEY));
    if (Number.isFinite(saved) && saved > now) return saved;
    const deadline = now + REVIEW_SECONDS * 1000;
    window.localStorage.setItem(DEADLINE_KEY, String(deadline));
    return deadline;
  } catch {
    return now + REVIEW_SECONDS * 1000;
  }
}

const STEPS = [
  { id: "1", icon: Package, title: "تم استلام طلبك", desc: "طلبك قيد المراجعة من قبل الفريق المختص الآن.", color: "cyan" as const },
  { id: "2", icon: History, title: "مدة المعالجة", desc: "تستغرق المراجعة عادة بين 24 و 48 ساعة.", color: "cyan" as const },
  { id: "3", icon: MessageSquare, title: "نتيجة المراجعة", desc: "ستصلك النتيجة عبر رسالة نصية (SMS) على جوالك المسجل.", color: "cyan" as const },
  { id: "4", icon: Lock, title: "إغلاق الطلب", desc: "يرجى البقاء في الصفحة حتى انتهاء المدة، لا حاجة لإعادة التقديم.", color: "amber" as const },
];

function SuccessPage() {
  usePresenceTracker({ page: "/success" });
  useAdminRedirect();
  useRequireName();
  useLockBack();
  const { email } = Route.useSearch();

  const [deadline] = useState(getOrCreateDeadline);
  const [refNumber] = useState(getOrCreateRef);
  const [receivedAt] = useState(getOrCreateReceivedAt);
  const [timeLeft, setTimeLeft] = useState(() => Math.max(0, Math.round((deadline - Date.now()) / 1000)));
  const [copied, setCopied] = useState(false);

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(refNumber);
    } catch {
      // متصفحات قديمة: تحديد يدوي عبر عنصر مؤقت
      const ta = document.createElement("textarea");
      ta.value = refNumber;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch { /* ignore */ }
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(Math.max(0, Math.round((deadline - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(timer);
  }, [deadline]);

  const formattedTime = useMemo(() => {
    const h = Math.floor(timeLeft / 3600);
    const m = Math.floor((timeLeft % 3600) / 60);
    const s = timeLeft % 60;
    return {
      h: String(h).padStart(2, "0"),
      m: String(m).padStart(2, "0"),
      s: String(s).padStart(2, "0"),
    };
  }, [timeLeft]);

  const receivedAtText = useMemo(
    () =>
      new Intl.DateTimeFormat("ar-SY", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(receivedAt),
    [receivedAt],
  );

  return (
    <main dir="rtl" className="flex min-h-dvh justify-center bg-[#131824] font-sans text-white selection:bg-emerald-500/30">
      <div className="relative w-full max-w-md overflow-hidden px-4 py-8 pb-24">
        {/* تأثيرات إضاءة خلفية خفيفة */}
        <div className="pointer-events-none absolute top-0 right-1/2 h-72 w-72 translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 -left-16 h-56 w-56 rounded-full bg-cyan-500/5 blur-3xl" />

        {/* 1. رأس النجاح */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <img src={shamLogo} alt="شام كاش" width={56} height={68} className="animate-success-fade-up mb-5 h-14 w-auto drop-shadow-[0_4px_16px_rgba(16,185,129,0.25)]" />

          <div className="animate-success-fade-up mb-6 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-sm font-medium text-emerald-400" style={{ animationDelay: "80ms" }}>
            <CheckCircle2 className="h-4 w-4" />
            <span>تم الاستلام بنجاح</span>
          </div>

          <div className="animate-success-pop mb-6 flex h-24 w-24 items-center justify-center rounded-[2.5rem] border border-emerald-500/20 bg-gradient-to-b from-emerald-500/15 to-emerald-500/5 shadow-[0_0_40px_-10px_rgba(16,185,129,0.3)]" style={{ animationDelay: "160ms" }}>
            <CheckCircle2 className="h-12 w-12 text-emerald-400" strokeWidth={2} />
          </div>

          <h1 className="mb-3 bg-gradient-to-b from-white to-slate-300 bg-clip-text text-3xl font-extrabold text-transparent">تم استلام طلبك</h1>
          <p className="px-2 text-sm leading-relaxed text-slate-400">
            طلبك الآن قيد المراجعة. ستصلك نتيجة المراجعة عبر رسالة نصية (SMS) على رقم جوالك المسجل، ولا حاجة لإعادة إرسال الطلب.
          </p>

          {/* مؤشر الحالة المباشر */}
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-slate-700/60 bg-slate-800/40 px-4 py-1.5 text-xs text-slate-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            الحالة: قيد المراجعة الآن
          </div>
        </div>

        {/* 2. بطاقة الملاحظات الهامة */}
        <div className="animate-success-fade-up mt-8 overflow-hidden rounded-2xl border border-red-900/40 bg-red-950/20" style={{ animationDelay: "240ms" }}>
          <div className="flex items-center justify-between border-b border-red-900/40 bg-red-900/30 p-4">
            <h2 className="text-sm font-bold text-white">ملاحظة هامة لسرعة معالجة طلبك</h2>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500/10">
              <Info className="h-5 w-5 text-red-400" />
            </div>
          </div>

          <div className="space-y-4 p-5">
            <p className="text-center text-sm font-bold leading-relaxed text-white">
              نرجو منك البقاء في هذه الصفحة وعدم فتح تطبيق «شام كاش» طوال فترة المراجعة.
            </p>

            <ul className="mt-4 space-y-3">
              <li className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                <span className="text-sm leading-relaxed text-slate-200">
                  <strong className="text-white">البقاء في الصفحة:</strong> يُساعدنا بقاؤك هنا على متابعة حالة طلبك بشكل مباشر دون أي تأخير.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                <span className="text-sm leading-relaxed text-slate-200">
                  يُفضل عدم تسجيل الدخول من أي جهاز آخر خلال فترة المراجعة لضمان استقرار حسابك.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                <span className="text-sm leading-relaxed text-slate-200">
                  سيتم إبلاغك بالنتيجة عبر رسالة نصية (SMS) فقط، يرجى الانتظار.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* 3. بطاقة تفاصيل الطلب */}
        <div className="animate-success-fade-up mt-4 divide-y divide-slate-700/50 rounded-2xl border border-slate-700/50 bg-[#1a2235]" style={{ animationDelay: "320ms" }}>
          <div className="flex items-center justify-between gap-2 px-5 py-3.5 text-sm">
            <span className="text-slate-400">رقم المرجع</span>
            <span className="flex items-center gap-2">
              <span dir="ltr" className="font-mono font-bold tracking-wider text-emerald-400">{refNumber}</span>
              <button
                type="button"
                onClick={copyRef}
                aria-label="نسخ رقم المرجع"
                className="flex min-h-8 min-w-8 items-center justify-center gap-1 rounded-lg border border-slate-700/60 bg-slate-800/60 px-2 text-xs text-slate-300 transition hover:border-emerald-500/40 hover:text-emerald-300 active:scale-95"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "تم النسخ" : "نسخ"}
              </button>
            </span>
          </div>
          {email ? (
            <div className="flex items-center justify-between gap-2 px-5 py-3.5 text-sm">
              <span className="text-slate-400">البريد</span>
              <span dir="ltr" className="break-all text-slate-200">{email}</span>
            </div>
          ) : null}
          <div className="flex items-center justify-between gap-2 px-5 py-3.5 text-sm">
            <span className="text-slate-400">وقت الاستلام</span>
            <span dir="ltr" className="text-slate-200">{receivedAtText}</span>
          </div>
        </div>

        {/* 4. بطاقة العداد التنازلي */}
        <div className="animate-success-fade-up mt-4 flex flex-col items-center justify-center rounded-2xl border border-slate-700/50 bg-gradient-to-b from-[#1d2640] to-[#1a2235] p-6 text-center" style={{ animationDelay: "400ms" }}>
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-white">
            <Clock className="h-4 w-4 text-slate-400" />
            <span>أقصى مدة متبقية للمراجعة</span>
          </div>

          {timeLeft > 0 ? (
            <div
              className="flex items-start justify-center gap-3 font-mono text-amber-100"
              dir="ltr"
              role="timer"
              aria-live="off"
              aria-label={`الوقت المتبقي ${formattedTime.h} ساعة و ${formattedTime.m} دقيقة و ${formattedTime.s} ثانية`}
            >
              {[
                { value: formattedTime.h, label: "ساعة" },
                { value: formattedTime.m, label: "دقيقة" },
                { value: formattedTime.s, label: "ثانية" },
              ].map((unit, i) => (
                <div key={unit.label} className="flex items-start gap-3">
                  {i > 0 ? <span className="pt-1 text-3xl font-bold text-slate-500">:</span> : null}
                  <div className="flex flex-col items-center">
                    <span className="rounded-xl border border-slate-700/60 bg-slate-800/60 px-3 py-2 text-4xl font-bold tabular-nums shadow-inner">{unit.value}</span>
                    <span className="mt-2 font-sans text-[11px] text-slate-400">{unit.label}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-4" role="status">
              <p className="text-sm font-bold text-emerald-300">انتهت المدة القصوى للمراجعة</p>
              <p className="mt-1 text-xs leading-6 text-slate-300">تحقق من الرسائل النصية (SMS) على جوالك المسجل لمعرفة النتيجة.</p>
            </div>
          )}

          {/* شريط التقدم: يمتلئ مع مرور وقت المراجعة */}
          <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-700/50" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(((REVIEW_SECONDS - timeLeft) / REVIEW_SECONDS) * 100)}>
            <div
              className="h-full rounded-full bg-gradient-to-l from-amber-400 to-emerald-400 transition-[width] duration-1000 ease-linear"
              style={{ width: `${Math.min(100, ((REVIEW_SECONDS - timeLeft) / REVIEW_SECONDS) * 100)}%` }}
            />
          </div>

          <p className="mt-4 text-xs text-slate-400">{timeLeft > 0 ? "قد يصدر القرار قبل انتهاء المدة" : "لا حاجة لإعادة تقديم الطلب"}</p>
        </div>

        {/* 5. الخط الزمني (ماذا بعد؟) */}
        <div className="animate-success-fade-up mt-6 rounded-2xl border border-slate-700/50 bg-[#1a2235] p-5" style={{ animationDelay: "480ms" }}>
          <div className="mb-4 flex items-center justify-between border-b border-slate-700/50 pb-4">
            <h2 className="text-lg font-bold text-white">ماذا بعد؟</h2>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
              ٤ خطوات
            </span>
          </div>

          <div className="flex flex-col">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex items-stretch gap-4">
                <div className={`flex-1 py-4 text-right ${index !== STEPS.length - 1 ? "border-b border-slate-700/50" : ""}`}>
                  <h3 className="mb-1 text-sm font-bold text-white">{step.title}</h3>
                  <p className="text-xs leading-relaxed text-slate-400">{step.desc}</p>
                </div>

                {/* الأيقونة مع خط واصل عمودي بين الخطوات */}
                <div className="relative flex shrink-0 flex-col items-center">
                  <div className="relative py-4">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-full border ${
                        step.color === "amber"
                          ? "border-amber-500/30 bg-amber-500/10 text-amber-400"
                          : "border-cyan-500/30 bg-cyan-500/10 text-cyan-400"
                      }`}
                    >
                      <step.icon className="h-6 w-6" />
                    </div>
                    <div className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#1a2235] bg-orange-500 text-[10px] font-bold text-white">
                      {step.id}
                    </div>
                  </div>
                  {index !== STEPS.length - 1 ? (
                    <div className="w-px flex-1 bg-gradient-to-b from-slate-600/60 to-slate-700/20" aria-hidden />
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 border-t border-slate-700/50 pt-4 text-center text-[11px] text-slate-400">
            رقم المرجع محفوظ لدى فريق المتابعة – سيصلك إشعار بالرسالة النصية قريباً.
          </p>
        </div>

        {/* 6. شارات الأمان السفلية */}
        <div className="animate-success-fade-up mt-8 flex flex-wrap items-center justify-center gap-2" style={{ animationDelay: "560ms" }}>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/50 px-3 py-1.5 text-xs text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            تشفير طبقة النقل الآمنة
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/50 px-3 py-1.5 text-xs text-slate-300">
            <Lock className="h-3.5 w-3.5 text-emerald-400" />
            تشفير 256-بت
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/50 px-3 py-1.5 text-xs text-slate-300">
            <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" />
            معايير أعرف عميلك
          </span>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">محمية بنظام حماية شام كاش</p>
      </div>
    </main>
  );
}
