import { describe, expect, it } from "vitest";

import { cdpOriginScopeRefusal } from "./CdpOriginScopeError.js";

const OPTIONS = "capture_web_screenshot";

describe("CDP origin scope refusal", () => {
  it("keeps the bare sentence when no document was reported", () => {
    expect(cdpOriginScopeRefusal(OPTIONS).detail).toBe(
      "The current document is outside the permitted HTTP(S) origin scope.",
    );
  });

  it("names the reported document without its userinfo", () => {
    expect(
      cdpOriginScopeRefusal(OPTIONS, {
        observedUrl: "https://user:password@outside.example/page",
      }).detail,
    ).toContain('the browser reported "https://outside.example/page"');
  });

  it("names an unparseable document such as a Chrome error page", () => {
    expect(
      cdpOriginScopeRefusal(OPTIONS, {
        observedUrl: "chrome-error://chromewebdata/",
      }).detail,
    ).toContain('the browser reported "chrome-error://chromewebdata/"');
  });

  it("bounds a reported document URL and states the cut", () => {
    const detail =
      cdpOriginScopeRefusal(OPTIONS, {
        observedUrl: `data:text/html,${"a".repeat(2048)}`,
      }).detail ?? "";
    expect(detail).toContain("…");
    expect(detail.length).toBeLessThan(700);
  });

  it("lets a caller keep a stage-specific detail", () => {
    expect(
      cdpOriginScopeRefusal(OPTIONS, {
        detail: "The selected target moved.",
        observedUrl: "https://outside.example/",
      }).detail,
    ).toBe("The selected target moved.");
  });
});
