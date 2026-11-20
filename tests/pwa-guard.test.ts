import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  isFramedWindow,
  isPreviewHostname,
  isSwKillSwitchRequested,
  isSwRegistrationBlocked,
} from "../src/lib/offline";

const win = (hostname: string, search = "", framed = false) => {
  const self = {};
  return { location: { hostname, search }, self, top: framed ? {} : self };
};

describe("worker registration guard", () => {
  it("blocks every Lovable preview host shape", () => {
    expect(isPreviewHostname("id-preview--119254c8-3f77-48d0-9659-4b0cc3453ca5.lovable.app")).toBe(true);
    expect(isPreviewHostname("preview-2--abc.lovable.app")).toBe(true);
    expect(isPreviewHostname("project--wowlgtymmenapfjqwuox-dev.lovable.app")).toBe(true);
    expect(isPreviewHostname("lovableproject.com")).toBe(true);
    expect(isPreviewHostname("beta.lovable.dev")).toBe(true);
  });

  it("does not block the published site or a lookalike host on another domain", () => {
    expect(isPreviewHostname("shamcashappsy.com")).toBe(false);
    expect(isPreviewHostname("preview-v2--shop.example.com")).toBe(false);
  });

  it("reads the ?sw=off kill switch", () => {
    expect(isSwKillSwitchRequested("?sw=off")).toBe(true);
    expect(isSwKillSwitchRequested("?sw=on")).toBe(false);
    expect(isSwKillSwitchRequested("")).toBe(false);
  });

  it("tells a framed page from a top-level one", () => {
    const self = {};
    expect(isFramedWindow({ self, top: self })).toBe(false);
    expect(isFramedWindow({ self, top: {} })).toBe(true);
  });

  it("refuses registration in a dev/test build, in a frame, and with ?sw=off", () => {
    // vitest runs with PROD=false, so even the published host is refused here.
    expect(isSwRegistrationBlocked(win("shamcashappsy.com"))).toBe(true);
    expect(isSwRegistrationBlocked(win("shamcashappsy.com", "?sw=off"))).toBe(true);
    expect(isSwRegistrationBlocked(win("shamcashappsy.com", "", true))).toBe(true);
  });
});

describe("install manifest", () => {
  const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8")) as {
    name: string;
    short_name: string;
    display: string;
    start_url: string;
    icons: Array<{ src: string; sizes: string; purpose?: string }>;
  };

  it("keeps the ShamCash name and standalone launch", () => {
    expect(manifest.name).toContain("ShamCash");
    expect(manifest.short_name).toBe("ShamCash");
    expect(manifest.display).toBe("standalone");
    expect(manifest.start_url).toBe("/");
  });

  it("ships every icon it declares, including a maskable one", () => {
    const srcs = manifest.icons.map((i) => i.src);
    expect(srcs).toContain("/icon-192.png");
    expect(srcs).toContain("/icon-512.png");
    expect(manifest.icons.some((i) => i.purpose === "maskable")).toBe(true);
    for (const src of srcs) expect(existsSync(`public${src}`)).toBe(true);
  });
});
