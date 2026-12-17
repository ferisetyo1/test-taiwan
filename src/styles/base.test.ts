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
    expect(contrast("#595959", "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#595959", "#f5f5f5")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffffff", "#c92a2a")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffffff", "#2e7d32")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffffff", "#333333")).toBeGreaterThanOrEqual(7);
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
