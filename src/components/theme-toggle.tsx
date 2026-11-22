import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

// صفحات لوحة التحكم والإدارة وشاشة المحفظة تحتفظ بتصميمها الخاص
const ADMIN_PATH_RE = /^\/(dashboard|devices|panel|success)(\/|$)/;

/** يُحقن في <head> لتطبيق هوية الموقع الموحدة قبل ظهور الصفحة (بدون وميض). */
export const themeInitScript = `try{var p=location.pathname;if(!/^\\/(dashboard|devices|panel|success)(\\/|$)/.test(p)){document.documentElement.classList.add("lux-site")}document.documentElement.classList.remove("theme-light")}catch(e){}`;

/** يطبّق الهوية الداكنة الفاخرة على كل صفحات العملاء عند التنقل. */
export function ThemeToggle() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdmin = ADMIN_PATH_RE.test(pathname);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("theme-light");
    root.classList.toggle("lux-site", !isAdmin);
  }, [isAdmin]);
  return null;
}
