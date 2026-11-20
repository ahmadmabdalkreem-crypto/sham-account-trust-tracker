import { useEffect, useRef, useState } from "react";
import { detectInstallDevice, isInstalledDisplay } from "./install-device";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/** The home page owns the browser's one-use install prompt. */
export function useInstall() {
  const [device, setDevice] = useState(() => detectInstallDevice(""));
  const [installed, setInstalled] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const promptRef = useRef<InstallPromptEvent | null>(null);
  const prompting = useRef(false);

  useEffect(() => {
    setDevice(detectInstallDevice(navigator.userAgent, navigator.maxTouchPoints));
    const display = window.matchMedia("(display-mode: standalone)");
    const refresh = () => {
      if (isInstalledDisplay(display.matches, (navigator as Navigator & { standalone?: boolean }).standalone)) {
        setInstalled(true);
        promptRef.current = null;
        setReady(false);
      }
    };
    const onPrompt = (event: Event) => {
      event.preventDefault();
      promptRef.current = event as InstallPromptEvent;
      setReady(true);
    };
    const onInstalled = () => {
      setInstalled(true);
      promptRef.current = null;
      setReady(false);
    };
    refresh();
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    display.addEventListener("change", refresh);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
      display.removeEventListener("change", refresh);
    };
  }, []);

  const requestInstall = async () => {
    if (prompting.current) return "busy" as const;
    const event = promptRef.current;
    if (!event) return "unavailable" as const;
    promptRef.current = null;
    setReady(false);
    prompting.current = true;
    setBusy(true);
    try {
      await event.prompt();
      return (await event.userChoice).outcome;
    } catch {
      return "unavailable" as const;
    } finally {
      prompting.current = false;
      setBusy(false);
    }
  };

  return { ...device, installed, ready, busy, requestInstall };
}