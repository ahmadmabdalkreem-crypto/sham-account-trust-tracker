import { Link } from "@tanstack/react-router";
import { ArrowLeft, ChevronRight, CircleCheck, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import shamLogo from "@/assets/sham-login-logo.webp";
import { HomeShapes } from "@/components/home-shapes";
import { usePresenceTracker } from "@/lib/presence";
import { useAdminRedirect } from "@/lib/admin-redirect";

export type ServicePageData = {
  path: string;
  title: string;
  intro: string;
  icon: LucideIcon;
  features: string[];
  sections: { title: string; body: string }[];
  steps: string[];
  faqs: { q: string; a: string }[];
};

/** قالب موحّد لصفحات الخدمات — كل أزرار الطلب توجّه إلى صفحة بيانات العميل. */
export function ServicePage({ data }: { data: ServicePageData }) {
  usePresenceTracker({ page: data.path });
  useAdminRedirect();
  const Icon = data.icon;

  return (
    <div dir="rtl" lang="ar" className="login-v5 relative min-h-dvh overflow-hidden text-foreground" style={{ "--gold": "#d7b56a", "--gold-2": "#ead7a4" } as React.CSSProperties}>
      <div aria-hidden className="home-v3 pointer-events-none fixed inset-0 z-0 overflow-hidden !bg-transparent">
        <HomeShapes />
      </div>

      <div className="relative z-10 mx-auto max-w-3xl px-5 pb-16">
        {/* الترويسة */}
        <header className="flex items-center justify-between py-4">
          <Link to="/" aria-label="رجوع للرئيسية" className="flex size-11 items-center justify-center rounded-full text-white/70 transition hover:text-white active:scale-95">
            <ChevronRight className="size-6" />
          </Link>
          <span className="trust-pill text-white/70">الموقع الرسمي</span>
        </header>

        {/* البطل */}
        <section className="pt-8 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl border border-white/15 bg-white/[0.06]">
            <Icon className="size-8 text-white" strokeWidth={1.4} />
          </span>
          <h1 className="login-title mt-6 text-3xl font-black text-white md:text-4xl">{data.title}</h1>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-8 text-white/65 md:text-base">{data.intro}</p>
          <Link
            to="/data"
            className="login-cta mx-auto mt-7 flex min-h-14 w-full max-w-sm items-center justify-center gap-2 rounded-2xl px-8 text-base font-bold text-white transition active:scale-[0.98]"
          >
            اطلب الخدمة مجاناً
            <ArrowLeft className="size-4" />
          </Link>
          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-emerald-300">
            <CircleCheck className="size-4" /> جميع خدماتنا مجانية بالكامل
          </p>
        </section>

        {/* المميزات */}
        <section className="mt-12 grid gap-3 sm:grid-cols-2">
          {data.features.map((f) => (
            <div key={f} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 backdrop-blur">
              <CircleCheck className="size-5 shrink-0 text-emerald-300" />
              <span className="text-sm font-bold text-white">{f}</span>
            </div>
          ))}
        </section>

        {/* الأقسام التعريفية */}
        <section className="mt-12 space-y-4">
          {data.sections.map((s) => (
            <div key={s.title} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur">
              <h2 className="text-lg font-bold text-white">{s.title}</h2>
              <p className="mt-3 text-sm leading-8 text-white/60">{s.body}</p>
            </div>
          ))}
        </section>

        {/* كيف تتم الخدمة */}
        <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur">
          <h2 className="text-lg font-bold text-white">كيف تتم الخدمة</h2>
          <ol className="mt-5 space-y-4">
            {data.steps.map((step, i) => (
              <li key={step} className="flex items-start gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-black text-white" dir="ltr">{i + 1}</span>
                <span className="pt-1 text-sm leading-7 text-white/75">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* الأسئلة الشائعة */}
        <section className="mt-12">
          <h2 className="text-xl font-black text-white">أسئلة شائعة</h2>
          <div className="mt-4">
            {data.faqs.map((f) => (
              <details key={f.q} className="group border-b border-white/10 py-4 first:pt-0">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-white">
                  {f.q}
                  <span className="grid size-7 shrink-0 place-items-center rounded-full border border-white/20 text-white/80 transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-7 text-white/60">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* دعوة أخيرة */}
        <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.05] p-6 text-center backdrop-blur">
          <ShieldCheck className="mx-auto size-8 text-emerald-300" />
          <p className="mt-3 text-sm leading-7 text-white/70">جاهز للبدء؟ اطلب الخدمة الآن وسيتواصل معك فريقنا.</p>
          <Link
            to="/data"
            className="login-cta mx-auto mt-5 flex min-h-12 w-full max-w-xs items-center justify-center gap-2 rounded-2xl px-6 text-sm font-bold text-white transition active:scale-[0.98]"
          >
            اطلب الخدمة مجاناً
            <ArrowLeft className="size-4" />
          </Link>
        </section>

        {/* التذييل */}
        <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/50">
          <p className="flex items-center gap-2 text-emerald-300"><ShieldCheck className="size-4" /> جميع الخدمات مجانية بالكامل</p>
          <p>© {new Date().getFullYear()} Customer Sham Cash</p>
        </footer>
      </div>
    </div>
  );
}
