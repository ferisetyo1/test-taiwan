import { describe, expect, it } from "vitest";
import tokens from "./tokens.css?raw";
import base from "./base.css?raw";
import grid from "../components/ProductGrid.module.css?raw";

const luminance = (hex: string) => {
  const channels = hex
    .replace("#", "")
    .match(/\w\w/g)!
    .map((part) => parseInt(part, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
};

const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("styles contracts", () => {
  it("defines the legacy-derived tokens", () => {
    expect(tokens).toContain("--color-ink: #333333");
    expect(tokens).toContain("--color-primary: #c92a2a");
    expect(tokens).toContain("--color-success: #2e7d32");
    expect(tokens).toContain("--color-focus: #2563eb");
  });

  it("meets WCAG AA contrast for text/button token pairs", () => {
    expect(contrast("#333333", "#ffffff")).toBeGreaterThanOrEqual(7);
    expect(contrast("#333333", "#f5f5f5")).toBeGreaterThanOrEqual(7);
    expect(contrast("#333333", "#eeeeee")).toBeGreaterThanOrEqual(7);
    expect(contrast("#595959", "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#595959", "#f5f5f5")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ff6b6b", "#333333")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffffff", "#c92a2a")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#c92a2a", "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffffff", "#a82020")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffffff", "#2e7d32")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffffff", "#256628")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffffff", "#333333")).toBeGreaterThanOrEqual(7);
  });

  it("meets WCAG non-text contrast for focus rings and control boundaries", () => {
    expect(contrast("#2563eb", "#ffffff")).toBeGreaterThanOrEqual(3);
    expect(contrast("#2563eb", "#f5f5f5")).toBeGreaterThanOrEqual(3);
    expect(contrast("#2563eb", "#eeeeee")).toBeGreaterThanOrEqual(3);
    expect(contrast("#8ab4ff", "#333333")).toBeGreaterThanOrEqual(3);
    expect(contrast("#8a8a8a", "#ffffff")).toBeGreaterThanOrEqual(3);
    expect(contrast("#8a8a8a", "#f5f5f5")).toBeGreaterThanOrEqual(3);
  });

  it("keeps raw colour literals inside tokens.css", () => {
    expect(tokens).toContain("--color-border-strong: #8a8a8a");
    expect(tokens).toContain("--color-focus-on-dark: #8ab4ff");

    const sheets = import.meta.glob("../**/*.css", {
      query: "?raw",
      import: "default",
      eager: true,
    }) as Record<string, string>;
    const offenders = Object.entries(sheets)
      .filter(([file]) => !file.endsWith("/tokens.css"))
      .filter(([, css]) => /#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(css))
      .map(([file]) => file);
    expect(offenders).toEqual([]);
  });

  it("suppresses motion under prefers-reduced-motion", () => {
    expect(base).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
    expect(base).toMatch(/animation-duration:\s*0\.01ms/);
    expect(base).toMatch(/transition-duration:\s*0\.01ms/);
  });

  it("uses explicit 4 / 2 / 1 column grid breakpoints", () => {
    expect(grid).toMatch(/grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/);
    expect(grid).toMatch(/@media \(max-width: 768px\)/);
    expect(grid).toMatch(/grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
    expect(grid).toMatch(/@media \(max-width: 360px\)/);
    expect(grid).toMatch(/grid-template-columns:\s*1fr/);
  });
});
