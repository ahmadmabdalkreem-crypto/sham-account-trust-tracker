export type InstallPlatform = "ios" | "android" | "desktop";

export function detectInstallDevice(ua: string, touchPoints = 0) {
  const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && touchPoints > 1);
  const platform: InstallPlatform = ios ? "ios" : /Android/i.test(ua) ? "android" : "desktop";
  return {
    platform,
    inApp: /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Line\/|Twitter|TikTok|musical_ly|BytedanceWebview|WhatsApp|Snapchat|MicroMessenger|Telegram|GSA\/|; wv\)/i.test(ua),
    iosBrowser: /CriOS/i.test(ua) ? "chrome" as const : /FxiOS|EdgiOS|OPiOS|YaBrowser|DuckDuckGo/i.test(ua) ? "other" as const : "safari" as const,
    iPad: ios && !/iPhone|iPod/i.test(ua),
  };
}

export function isInstalledDisplay(standalone: boolean, navigatorStandalone?: boolean) {
  return standalone || navigatorStandalone === true;
}