<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Supervisor↔client chat lives in chat_* tables with no public RLS policies; all access goes through src/lib/chat.functions.ts (admin cookie gate / client session id) — keeps chats invisible to anyone else.
- Chat feature flag is chat_settings.supervisor_client_chat_enabled; UI must hide entirely when false — so the site runs unchanged without it.
- All client pages share the homepage's dark identity via html.lux-site (set by themeInitScript/ThemeToggle, overrides in src/styles/lux-home.css); admin and wallet paths are excluded and the light theme is retired — one consistent brand across the site.

- Exchange rate is fetched server-side in a server function with in-memory cache and a fallback value — keeps the page working if the source is down.

- Capacitor wraps the published URL (server.url) instead of a static webDir build — the app is SSR, so there is no static bundle to ship.
- Every /sw.js registration must go through isSwRegistrationBlocked() in src/lib/offline.ts, so the worker never registers in preview, dev, or an iframe.
- Notification UI (bell, devices screen, settings dialog) renders only when isPushConfigured reports VAPID keys on the server — so the site runs unchanged without them.
- The home page owns installation through useInstall; install dialogs use a portal and links use the current origin — prevents reused prompts, offscreen sheets, and opening another project.
- Homepage presentation uses scoped client-screen semantic tokens and the shared Button variants, including its portal CTA — preserves client identity in both themes without changing admin screens.

- Homepage (src/routes/index.tsx) uses its own palette scoped to `.lux-home` in src/styles/lux-home.css and ignores the global light/dark theme — keeps the luxury look without touching other pages.
- APK file details (url/version/size) live only in src/lib/apk.ts; an empty url makes every download button scroll to the download section instead of linking to a dead file.
- Homepage share metadata uses a CDN-backed 1200×630 image pointer and absolute primary-domain URLs in the leaf head only — keeps social previews lightweight without overriding other pages.
