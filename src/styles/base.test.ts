import { describe, expect, it } from "vitest";
import tokens from "./tokens.css?raw";
import base from "./base.css?raw";
import grid from "../components/ProductGrid.module.css?raw";

const tokenMap = Object.fromEntries(
  [...tokens.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map((match) => [
    match[1].replace(/^color-/, ""),
    match[2].toLowerCase(),
  ]),
);

const color = (name: string): string => {
  const value = tokenMap[name];
  if (!value) throw new Error(`Missing hex colour token --${name}`);
  return value;
};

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

const contrastTokens = (foreground: string, background: string) =>
  contrast(color(foreground), color(background));

describe("styles contracts", () => {
  it("defines the legacy-derived tokens", () => {
    expect(tokenMap).toMatchObject({
      ink: "#333333",
      "ink-soft": "#595959",
      bg: "#f5f5f5",
      surface: "#ffffff",
      border: "#dddddd",
      "border-strong": "#8a8a8a",
      divider: "#eeeeee",
      tile: "#eeeeee",
      accent: "#ff6b6b",
      primary: "#c92a2a",
      "primary-hover": "#a82020",
      success: "#2e7d32",
      "success-hover": "#256628",
      focus: "#2563eb",
      "focus-on-dark": "#8ab4ff",
    });
  });

  it("meets WCAG AA contrast for text/button token pairs", () => {
    expect(contrastTokens("ink", "surface")).toBeGreaterThanOrEqual(7);
    expect(contrastTokens("ink", "bg")).toBeGreaterThanOrEqual(7);
    expect(contrastTokens("ink", "tile")).toBeGreaterThanOrEqual(7);
    expect(contrastTokens("ink-soft", "surface")).toBeGreaterThanOrEqual(4.5);
    expect(contrastTokens("ink-soft", "bg")).toBeGreaterThanOrEqual(4.5);
    expect(contrastTokens("accent", "ink")).toBeGreaterThanOrEqual(4.5);
    expect(contrastTokens("surface", "primary")).toBeGreaterThanOrEqual(4.5);
    expect(contrastTokens("primary", "surface")).toBeGreaterThanOrEqual(4.5);
    expect(contrastTokens("surface", "primary-hover")).toBeGreaterThanOrEqual(4.5);
    expect(contrastTokens("surface", "success")).toBeGreaterThanOrEqual(4.5);
    expect(contrastTokens("surface", "success-hover")).toBeGreaterThanOrEqual(4.5);
    expect(contrastTokens("surface", "ink")).toBeGreaterThanOrEqual(7);
  });

  it("meets WCAG non-text contrast for focus rings and control boundaries", () => {
    expect(contrastTokens("focus", "surface")).toBeGreaterThanOrEqual(3);
    expect(contrastTokens("focus", "bg")).toBeGreaterThanOrEqual(3);
    expect(contrastTokens("focus", "tile")).toBeGreaterThanOrEqual(3);
    expect(contrastTokens("focus-on-dark", "ink")).toBeGreaterThanOrEqual(3);
    expect(contrastTokens("border-strong", "surface")).toBeGreaterThanOrEqual(3);
    expect(contrastTokens("border-strong", "bg")).toBeGreaterThanOrEqual(3);
  });

  it("keeps raw colour literals inside tokens.css", () => {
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
