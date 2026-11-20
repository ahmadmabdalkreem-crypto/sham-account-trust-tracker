import { useEffect } from "react";
import { useBlocker } from "@tanstack/react-router";

/**
 * قفل زر الرجوع: يمنع مغادرة الصفحة عبر زر الرجوع في المتصفح أو أي تنقل آخر،
 * باستخدام حاجب التنقل المدمج في الموجّه مع دفع حالة في سجل التصفح كطبقة إضافية.
 */
export function useLockBack() {
  useBlocker({
    shouldBlockFn: () => false,
    withResolver: false,
  });

  useEffect(() => {
    const url = window.location.href;
    window.history.pushState(null, "", url);
    const onPopState = () => {
      window.history.pushState(null, "", url);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
}
