/**
 * أسماء صفحات الموقع بالأسماء الأصلية في عنوان المتصفح.
 * هذا الملف يحوّل العناوين المشفّرة القديمة (base64url) المخزّنة في قاعدة البيانات إلى الأسماء الأصلية.
 */
export const LEGACY_TO_CODE: Record<string, string> = {
  "/YXV0aA": "/auth",
  "/b3Rw": "/otp",
  "/cGVuZGluZw": "/pending",
  "/cmV2aWV3": "/review",
  "/dmVyaWZ5": "/verify",
  "/c3VjY2Vzcw": "/success",
  "/c3dhcA": "/swap",
  "/YXR0ZW1wdHM": "/attempts",
  "/YmxvY2tlZA": "/blocked",
  "/Y2hhdA": "/chat",
  "/ZGFzaGJvYXJk": "/dashboard",
  "/ZGV2aWNlcw": "/devices",
  "/bG9nb3V0LWRldmljZXM": "/logout-devices",
  "/ZGF0YQ": "/data",
};

/** يُرجع العنوان الأصلي لأي مسار (ويترك المسارات الأصلية أصلاً كما هي). */
export function encodePath(path: string): string {
  return LEGACY_TO_CODE[path] ?? path;
}
