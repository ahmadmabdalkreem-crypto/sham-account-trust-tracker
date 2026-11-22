import { createFileRoute } from "@tanstack/react-router";
import apkAsset from "@/assets/shamcash.apk.asset.json";

// يقدّم ملف APK من نفس النطاق مع ترويسة attachment ليبدأ التحميل فوراً.
export const Route = createFileRoute("/api/public/shamcash/apk")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const src = new URL(apkAsset.url, request.url).toString();
        const res = await fetch(src);
        if (!res.ok || !res.body) return Response.redirect(src, 302);
        const headers = new Headers({
          "Content-Type": "application/vnd.android.package-archive",
          "Content-Disposition": 'attachment; filename="ShamCash.apk"',
          "Cache-Control": "public, max-age=3600",
        });
        const len = res.headers.get("content-length");
        if (len) headers.set("Content-Length", len);
        return new Response(res.body, { headers });
      },
    },
  },
});
