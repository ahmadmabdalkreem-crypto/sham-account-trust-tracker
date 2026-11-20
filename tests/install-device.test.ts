import { describe, expect, it } from "vitest";
import { detectInstallDevice, isInstalledDisplay } from "../src/lib/install-device";

describe("phone installation detection", () => {
  it("recognizes an iPad using desktop mode", () => {
    expect(detectInstallDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X) Safari/605", 5).platform).toBe("ios");
    expect(detectInstallDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X) Safari/605", 0).platform).toBe("desktop");
  });
  it("recognizes Android embedded browsers", () => {
    expect(detectInstallDevice("Mozilla/5.0 (Linux; Android 14; Pixel; wv) Chrome/120").inApp).toBe(true);
    expect(detectInstallDevice("Mozilla/5.0 (Linux; Android 14; Pixel) Chrome/120").inApp).toBe(false);
  });
  it("distinguishes iPhone Chrome from Safari", () => {
    expect(detectInstallDevice("iPhone CriOS/120 Mobile Safari/605").iosBrowser).toBe("chrome");
    expect(detectInstallDevice("iPhone Version/18 Mobile Safari/605").iosBrowser).toBe("safari");
  });
  it("recognizes standalone display on Android and iOS", () => {
    expect(isInstalledDisplay(true, false)).toBe(true);
    expect(isInstalledDisplay(false, true)).toBe(true);
    expect(isInstalledDisplay(false, false)).toBe(false);
  });
});