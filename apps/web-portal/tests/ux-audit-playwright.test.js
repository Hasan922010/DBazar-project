/**
 * Automated UX/UI & Playwright Minimalist Design Audit (`/ux-audit-playwright`)
 * Verifies all 5 mandatory gates from `.antigravity/skills/ui-minimalist-design/SKILL.md`
 * and `.antigravity/skills/ux-audit-playwright/SKILL.md` across Web-Portal, POS, and Mobile App.
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { WebPortalStore, renderCabinetHtml } from "../src/index.js";
import { OfflinePosDatabase, renderPosScreenHtml } from "../../pos-client/src/index.js";
import { MobileAppController, renderMobileScreenHtml } from "../../mobile-app/src/index.js";
import { FORBIDDEN_UI_JARGON, assertZeroJargonInText } from "../../../packages/ui-tokens/src/index.js";
import { SAMPLE_OFFER } from "../../../packages/shared-utils/src/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cssPath = path.join(__dirname, "../../../packages/ui-tokens/design-system.css");

function countPrimaryCtaButtons(html) {
  const matches = html.match(/data-primary-cta="true"/g);
  return matches ? matches.length : 0;
}

test("UX Audit Gate 1 & 2: 3-Second Rule (Strictly 1 Primary CTA per screen) & Zero Jargon across all 7 screens", () => {
  const mfg = new WebPortalStore("MANUFACTURER");
  const dist = new WebPortalStore("INTERMEDIARY");
  const buyer = new WebPortalStore("CUSTOMER");

  const posOnline = new OfflinePosDatabase({
    storeId: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee",
    terminalId: "TERM-BARAKA-01",
    storeName: "Baraka Minimarket Kassa #1",
  });
  const posOffline = new OfflinePosDatabase({
    storeId: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee",
    terminalId: "TERM-BARAKA-01",
    storeName: "Baraka Minimarket Kassa #1",
  });
  posOffline.isOnline = false;

  const mobBuyer = new MobileAppController("BUYER_OR_AGENT");
  const mobDriver = new MobileAppController("DRIVER");
  mobDriver.activeDelivery = {
    shipmentId: "99999999-9999-9999-9999-999999999999",
    subOrderId: "88888888-8888-8888-8888-888888888888",
    customerName: "Baraka Minimarket #1",
    customerPhone: "+998904440044",
    address: "Toshkent sh., Chilonzor-9",
    status: "ASSIGNED",
    latMicrodeg: 41311081,
    lngMicrodeg: 69240562,
  };

  const screens = [
    {
      name: "Web-Portal Manufacturer",
      html: renderCabinetHtml(mfg, {
        vmi: { total_store_stock_qty: 500, total_sold_qty: 120, low_stock_alert_count: 1, items: [] },
        offers: [SAMPLE_OFFER],
      }),
    },
    {
      name: "Web-Portal Intermediary",
      html: renderCabinetHtml(dist, {
        vmi: { total_store_stock_qty: 300, total_sold_qty: 80, low_stock_alert_count: 2, items: [] },
        offers: [SAMPLE_OFFER],
        autoRestock: [{ product_name: "Bug'doy uni 50kg", current_pos_qty: 3, recommended_order_qty: 20 }],
      }),
    },
    {
      name: "Web-Portal Buyer",
      html: renderCabinetHtml(buyer, { offers: [SAMPLE_OFFER] }),
    },
    {
      name: "POS Client Online",
      html: renderPosScreenHtml(posOnline, 18_500_000),
    },
    {
      name: "POS Client Offline",
      html: renderPosScreenHtml(posOffline, 18_500_000),
    },
    {
      name: "Mobile App Buyer",
      html: renderMobileScreenHtml(mobBuyer),
    },
    {
      name: "Mobile App Driver",
      html: renderMobileScreenHtml(mobDriver),
    },
  ];

  for (const screen of screens) {
    assert.equal(
      countPrimaryCtaButtons(screen.html),
      1,
      `${screen.name} must have strictly 1 Primary CTA button ([data-primary-cta="true"])`
    );
    const visibleText = screen.html.replace(/<[^>]+>/g, " ");
    assertZeroJargonInText(visibleText);
    assert.match(screen.html, /tabular-nums/, `${screen.name} must use tabular-nums for numbers`);
  }

  for (const term of FORBIDDEN_UI_JARGON) {
    assert.throws(
      () => assertZeroJargonInText(`Test matnida ${term} bor`),
      /UI Jargon/,
      `Forbidden jargon '${term}' must be rejected`
    );
  }
});

test("UX Audit Gate 3: CSS Design System Tokens, Touch Targets (48px/56px) & POS 60/40 Split", () => {
  const css = fs.readFileSync(cssPath, "utf-8");
  const requiredTokens = [
    ["--bg-page", "#F8FAFC"],
    ["--bg-surface", "#FFFFFF"],
    ["--border-subtle", "#E2E8F0"],
    ["--text-primary", "#0F172A"],
    ["--text-secondary", "#475569"],
    ["--brand-primary", "#2563EB"],
    ["--status-success", "#16A34A"],
    ["--status-warning", "#D97706"],
    ["--status-danger", "#DC2626"],
  ];

  for (const [token, hex] of requiredTokens) {
    assert.match(
      css,
      new RegExp(`${token}:\\s*${hex}`, "i"),
      `design-system.css must define ${token}: ${hex}`
    );
  }

  const pos = new OfflinePosDatabase({
    storeId: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee",
    terminalId: "TERM-BARAKA-01",
    storeName: "Baraka Minimarket Kassa #1",
  });
  pos.isOnline = false;
  const posHtml = renderPosScreenHtml(pos, 125_000_000);
  assert.match(posHtml, /data-layout-split="60-40"/);
  assert.match(posHtml, /min-height:56px/);
  assert.match(posHtml, /Oflayn rejim — kassa ishlamoqda/);
  assert.match(posHtml, /1 tugmada kirim \(QR\) \(F4\)/);
  assert.match(posHtml, /Bekor qilish \(Esc\)/);
  assert.match(posHtml, /TO'LASH \(F12\)/);
});

test("UX Audit Gate 4 & 5: Skeleton, Empty, Error States, Progressive Disclosure Drawer & Mobile Thumb Zone", () => {
  const buyer = new WebPortalStore("CUSTOMER");

  // Skeleton state
  const loadingHtml = renderCabinetHtml(buyer, { isLoading: true });
  assert.match(loadingHtml, /Ma'lumotlar yuklanmoqda\.\.\./);

  // Empty state
  const emptyHtml = renderCabinetHtml(buyer, { offers: [] });
  assert.match(emptyHtml, /Hozircha tovarlar yo'q/);

  // Network Error state (Zero 'Error 500' jargon)
  const errorHtml = renderCabinetHtml(buyer, { hasNetworkError: true });
  assert.match(errorHtml, /Aloqa uzildi — qayta urinib ko'ring/);
  assert.equal(errorHtml.includes("500"), false);

  // Progressive Disclosure: 17-digit MXIK, Partiya raqami, Yaroqlilik muddati, Necha kunga yetishi only in Drawer
  const closedHtml = renderCabinetHtml(buyer, { offers: [SAMPLE_OFFER] });
  assert.equal(closedHtml.includes("01901001001000001"), false);
  assert.equal(closedHtml.includes("Partiya raqami"), false);

  buyer.openDetailsDrawer(SAMPLE_OFFER, "BATCH-2026-11");
  const openHtml = renderCabinetHtml(buyer, { offers: [SAMPLE_OFFER] });
  assert.equal(openHtml.includes("01901001001000001"), true);
  assert.match(openHtml, /Partiya raqami/);
  assert.match(openHtml, /Yaroqlilik muddati/);
  assert.match(openHtml, /Necha kunga yetishi/);

  // Mobile Driver Thumb Zone & Required Actions
  const driverApp = new MobileAppController("DRIVER");
  driverApp.activeDelivery = {
    shipmentId: "99999999-9999-9999-9999-999999999999",
    subOrderId: "88888888-8888-8888-8888-888888888888",
    customerName: "Baraka Minimarket #1",
    customerPhone: "+998904440044",
    address: "Toshkent sh., Chilonzor-9",
    status: "ASSIGNED",
    latMicrodeg: 41311081,
    lngMicrodeg: 69240562,
  };
  const driverHtml = renderMobileScreenHtml(driverApp);
  assert.match(driverHtml, /data-thumb-zone="true"/);
  assert.match(driverHtml, /Xaritada ochish/);
  assert.match(driverHtml, /Qo'ng'iroq/);
  assert.match(driverHtml, /Ombordan oldim/);
});
