/**
 * `@dbazar/ui-tokens` — Design tokens, zero-jargon Uzbek dictionary, and UX compliance guards.
 * Strictly enforces `.antigravity/skills/ui-minimalist-design/SKILL.md`.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
export { getGoogleIconSvg } from "./google-icons.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const designTokens = JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "tokens.json"), "utf-8")
);

export const uzDictionary = JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "i18n", "uz.json"), "utf-8")
);

export const FORBIDDEN_UI_JARGON = [
  "SKU",
  "Product Variant",
  "VMI",
  "Sell-Through",
  "Days of Supply",
  "Escrow",
  "Sub-order",
  "Batch ID",
  "Lot ID",
  "Auto Stock Import",
  "Debt Book",
  "BNPL",
  "Offline Queue Pending",
  "Error 500",
  "Network Failed",
];

export function assertZeroJargonInText(visibleText) {
  for (const term of FORBIDDEN_UI_JARGON) {
    const regex = new RegExp(`\\b${term}\\b`, "i");
    if (regex.test(visibleText)) {
      throw new Error(
        `UI Jargon qoidabuzarligi: Foydalanuvchi ekranida '${term}' so'zi ishlatilishi taqiqlanadi (/ui-minimalist-design).`
      );
    }
  }
}

export function resolveThemeAttribute(mode, systemPrefersDark = false) {
  if (mode === "system") {
    return systemPrefersDark ? "dark" : "light";
  }
  return mode;
}

export const DBAZAR_LOGO_MARK_SVG = fs.readFileSync(
  path.join(__dirname, "..", "assets", "dbazar-mark.svg"),
  "utf-8"
);

export const DBAZAR_LOGO_FULL_SVG = fs.readFileSync(
  path.join(__dirname, "..", "assets", "dbazar-logo.svg"),
  "utf-8"
);

export function getDbazarLogoSvg(size = 36) {
  return `<svg class="dbazar-logo-svg" data-brand-logo="dbazar" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}" role="img" aria-label="DBazar Logo"><defs><linearGradient id="dbz-g-${size}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#7000FF"/><stop offset="52%" stop-color="#2563EB"/><stop offset="100%" stop-color="#0EA5E9"/></linearGradient></defs><rect x="16" y="16" width="480" height="480" rx="124" fill="url(#dbz-g-${size})"/><path d="M196 154 C196 112 316 112 316 154" fill="none" stroke="#FEF08A" stroke-width="28" stroke-linecap="round"/><path d="M154 166 H254 C332 166 382 214 382 276 C382 338 332 386 254 386 H154 Z M212 220 V332 H252 C296 332 322 308 322 276 C322 244 296 220 252 220 Z" fill="#FFFFFF" fill-rule="evenodd"/><circle cx="260" cy="276" r="22" fill="#FEF08A"/></svg>`;
}
