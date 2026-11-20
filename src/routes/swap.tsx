import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AppScreen } from "@/components/app-screen";
import { PhoneSwapSimulator } from "@/components/phone-swap-simulator";
import { usePresenceTracker } from "@/lib/presence";
import { useAdminRedirect } from "@/lib/admin-redirect";
import { useRequireName } from "@/lib/require-name";
import { useLang, SWAP_STR } from "@/lib/i18n";

const searchSchema = z.object({ email: z.string().optional() });

export const Route = createFileRoute("/swap")({
  ssr: false,
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { name: "robots", content: "noindex, nofollow" },
      { title: "تبديل العملة | شام كاش" },
      { name: "description", content: "تفعيل خيار تبديل العملة على حساب شام كاش." },
      { property: "og:title", content: "تبديل العملة — شام كاش" },
      { property: "og:description", content: "طلب إضافة خيار تبديل العملة قيد المعالجة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SwapPage,
});

function SwapPage() {
  usePresenceTracker({ page: "/swap" });
  useAdminRedirect();
  useRequireName();
  const { email } = Route.useSearch();
  const lang = useLang();
  const t = SWAP_STR[lang];
  return (
    <AppScreen width="sm">
      <div dir={lang === "ar" ? "rtl" : "ltr"} className="flex flex-col items-center text-center text-white">
        <h1 className="text-2xl font-bold sm:text-3xl">{t.title}</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-white/70">
          {t.subtitle}
        </p>
        {email ? (
          <div className="mt-5 w-full rounded-2xl bg-white/[0.06] px-4 py-2.5 text-xs text-white/80 ring-1 ring-white/10">
            {t.email} <span className="font-medium text-white">{email}</span>
          </div>
        ) : null}

        <div className="mt-6 w-full">
          <PhoneSwapSimulator />
        </div>
      </div>
    </AppScreen>
  );
}
