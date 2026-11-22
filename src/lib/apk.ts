import apkAsset from "@/assets/shamcash.apk.asset.json";

/**
 * بيانات ملف التطبيق (APK). ضع الرابط المباشر في `url` فيعمل زر التحميل فوراً.
 * عند بقاء `url` فارغاً يرشد الزر الزائر إلى قسم التحميل دون رابط معطّل.
 */
export const APK = {
  url: apkAsset.url ? "/api/public/shamcash/apk" : "",
  version: "3.0.2",
  size: "6.6 MB",
  android: "Android 8.0+",
} as const;

export const APK_UNAVAILABLE_EVENT = "apk-unavailable";

export function scrollToId(id: string) {
  if (typeof document === "undefined") return;
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

/** يُستدعى عند الضغط على زر التحميل: يعيد true إن كان الرابط متاحاً ويتولى المتصفح التحميل. */
export function handleApkClick(e: { preventDefault: () => void }) {
  if (APK.url) { markApkDownloaded(); return true; }
  e.preventDefault();
  scrollToId("download");
  window.dispatchEvent(new Event(APK_UNAVAILABLE_EVENT));
  return false;
}

const DL_KEY = "apk-downloaded";
/** يتذكر على هذا الجهاز أن الزائر نزّل التطبيق، حتى لا يبدأ التنزيل التلقائي مجدداً. */
export function markApkDownloaded() {
  try { localStorage.setItem(DL_KEY, APK.version); } catch { /* ignore */ }
}
export function hasDownloadedApk() {
  try { return !!localStorage.getItem(DL_KEY); } catch { return false; }
}
