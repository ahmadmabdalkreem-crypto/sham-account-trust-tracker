/**
 * Site worker registration: production only, never in preview/editor.
 *
 * The same guard is used by the offline setup and by the push client, so no
 * screen can register /sw.js inside a Lovable preview and leave stale caches
 * behind.
 */

const PREVIEW_DOMAINS = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];

/** True for Lovable preview/editor hosts, false for the published site. */
export function isPreviewHostname(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (h === "localhost" || h === "127.0.0.1") return false;
  if (h === "lovableproject.com" || h.endsWith(".lovableproject.com")) return true;
  if (h === "lovableproject-dev.com" || h.endsWith(".lovableproject-dev.com")) return true;
  if (h === "beta.lovable.dev" || h.endsWith(".beta.lovable.dev")) return true;
  const first = h.split(".")[0] ?? "";
  const onPreviewDomain = PREVIEW_DOMAINS.some((d) => h.endsWith(d));
  if (!onPreviewDomain) return false;
  // main / numbered draft / commit previews: id-preview--… or preview[-x]--…
  if (/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+/.test(first)) return true;
  // per-project dev host: project--<id>-dev.lovable.app
  if (/^project--[a-z0-9-]+-dev$/.test(first)) return true;
  return false;
}

type WorkerWindow = {
  location: { hostname: string; search: string };
  self: unknown;
  top: unknown;
};

/** True when the page is embedded in a frame (editor previews). */
export function isFramedWindow(w: { self: unknown; top: unknown }): boolean {
  try {
    return w.self !== w.top;
  } catch {
    return true;
  }
}

/** True when the URL asks for the worker to be switched off: ?sw=off. */
export function isSwKillSwitchRequested(search: string): boolean {
  return new URLSearchParams(search).get("sw") === "off";
}

/** True when /sw.js must not be registered here (preview, iframe, dev, ?sw=off). */
export function isSwRegistrationBlocked(win?: WorkerWindow): boolean {
  const w = win ?? (typeof window === "undefined" ? undefined : (window as unknown as WorkerWindow));
  if (!w) return true;
  if (isFramedWindow(w)) return true;
  if (isPreviewHostname(w.location.hostname)) return true;
  if (isSwKillSwitchRequested(w.location.search)) return true;
  if (!import.meta.env.PROD) return true;
  return false;
}

/** Drop any registration of this site's worker (preview cleanup / kill switch). */
export function unregisterSiteWorker(): void {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  navigator.serviceWorker
    .getRegistrations()
    .then((regs) => {
      regs.forEach((r) => {
        const script = r.active?.scriptURL ?? r.installing?.scriptURL ?? r.waiting?.scriptURL ?? "";
        if (script.endsWith("/sw.js")) void r.unregister();
      });
    })
    .catch(() => {});
}

/** Registers the site worker for offline use — production only, never in preview/editor. */
export function setupOffline() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  if (isSwRegistrationBlocked()) {
    unregisterSiteWorker();
    return;
  }
  navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
}
