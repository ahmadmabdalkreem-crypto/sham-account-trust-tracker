const KEY = "sham_stale_reload_at";

/**
 * After a new publish, tabs still open on the old version call server functions
 * the new server no longer knows (HTML 500 instead of a server-fn response).
 * Detect that and reload the page once (at most every 60s) to load the new version.
 */
export function installStaleBuildReload() {
  if (typeof window === "undefined") return;
  const w = window as Window & { __staleReloadInstalled?: boolean };
  if (w.__staleReloadInstalled) return;
  w.__staleReloadInstalled = true;
  const reloadOnce = () => {
    try {
      const last = Number(sessionStorage.getItem(KEY) || 0);
      if (Date.now() - last <= 60_000) return false;
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch { /* ignore */ }
    window.location.reload();
    return true;
  };
  // Old page files removed by a new publish: reload instead of a broken page
  window.addEventListener("vite:preloadError", (e) => { if (reloadOnce()) e.preventDefault(); });
  window.addEventListener("unhandledrejection", (e) => {
    const msg = String((e.reason as Error | undefined)?.message ?? e.reason ?? "");
    if (/dynamically imported module|Importing a module script failed|Server function info not found/i.test(msg)) reloadOnce();
  });
  const orig = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const res = await orig(input, init);
    try {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (url.includes("/_serverFn/") && res.status >= 500 && (res.headers.get("content-type") || "").includes("text/html")) {
        reloadOnce();
      }
    } catch { /* ignore */ }
    return res;
  };
}
