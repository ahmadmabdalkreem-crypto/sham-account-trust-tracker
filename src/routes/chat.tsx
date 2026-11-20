import { createFileRoute } from "@tanstack/react-router";
import { usePresenceTracker } from "@/lib/presence";
import { useAdminRedirect } from "@/lib/admin-redirect";
import { AppScreen } from "@/components/app-screen";
import { ClientChatPanel } from "@/components/chat/client-chat";
import { useLang, CHAT_STR } from "@/lib/i18n";

export const Route = createFileRoute("/chat")({
  ssr: false,
  head: () => ({
    meta: [
      { name: "robots", content: "noindex, nofollow" },
      { title: "الدردشة مع الدعم | شام كاش" },
      { name: "description", content: "محادثة خاصة وآمنة مع فريق دعم شام كاش بخصوص طلبك." },
      { property: "og:title", content: "الدردشة مع الدعم — شام كاش" },
      { property: "og:description", content: "محادثة خاصة وآمنة مع فريق دعم شام كاش بخصوص طلبك." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatPage,
});

function ChatPage() {
  usePresenceTracker({ page: "/chat" });
  useAdminRedirect();
  const lang = useLang();
  return (
    <AppScreen>
      <div dir={lang === "ar" ? "rtl" : "ltr"} className="w-full">
        <h1 className="mb-4 text-center text-xl font-bold text-foreground sm:text-2xl">{CHAT_STR[lang].title}</h1>
        <ClientChatPanel />
      </div>
    </AppScreen>
  );
}
