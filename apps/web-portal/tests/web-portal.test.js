import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WebPortalStore, renderCabinetHtml } from "../src/index.js";
import { assertZeroJargonInText } from "../../../packages/ui-tokens/src/index.js";
import { SAMPLE_OFFER } from "../../../packages/shared-utils/src/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test("Web-Portal Manufacturer 3-step product form, VMI Traffic-Light cards & zero jargon", () => {
  const mfg = new WebPortalStore("MANUFACTURER");
  assert.equal(mfg.getSidebarMenu().length, 5);

  mfg.submitManufacturerStep1("Kungaboqar yog'i Oliya", "Oliya", "1 Litr PET");
  assert.equal(mfg.wizard.step, 2);

  assert.throws(() => mfg.submitManufacturerStep2("12345", "478001"), /17 ta raqam/);
  mfg.submitManufacturerStep2("01901001001000001", "4780010010011", 12);
  assert.equal(mfg.wizard.step, 3);

  const completed = mfg.submitManufacturerStep3(1_800_000, [
    { min_qty: 50, max_qty: null, unit_price_tiyin: 1_650_000 },
  ]);
  assert.equal(completed.basePriceTiyin, 1_800_000);

  const html = renderCabinetHtml(mfg, {
    vmi: {
      total_store_stock_qty: 420,
      total_sold_qty: 185,
      low_stock_alert_count: 2,
      items: [],
    },
    offers: [SAMPLE_OFFER],
  });
  assert.match(html, /Do'konlardagi qoldiq/);
  assert.match(html, /Kunlik sotuv/);
  assert.match(html, /Tez tugaydigan tovarlar/);
  assert.match(html, /Kelgan ulgurji buyurtmalar/);
  assert.match(html, /30 kunlik hududiy talab prognozi/);
  assert.match(html, /mfg-product-wizard-drawer/);
  assert.match(html, /data-google-icon="dashboard"/);
  assert.match(html, /data-google-icon="inventory_2"/);
  assert.match(html, /data-google-icon="receipt_long"/);
  assert.match(html, /data-google-icon="add_circle"/);
  assert.equal(html.includes("Savatda:"), false, "Manufacturer cabinet must not show Buyer cart pill");
  assert.match(html, /tabular-nums/);

  // Verify all 5 Manufacturer sidebar sections activate cleanly
  for (const secKey of ["OVERVIEW", "PRODUCTS", "TIERS", "DEALERS", "SETTINGS"]) {
    assert.equal(mfg.setActiveSection(secKey), secKey);
    const secHtml = renderCabinetHtml(mfg, { offers: [SAMPLE_OFFER] });
    assert.match(
      secHtml,
      new RegExp(`data-portal-section="${secKey}" data-section-active="true"`)
    );
  }

  // Verify Manufacturer warehouse batch receipt, tier override, tender bid & 1-click order confirm
  const batchRes = mfg.receiveBatchStock({ warehouseCode: "WH-MFG-01", batchId: "BATCH-2026-12", qty: 200 });
  assert.equal(batchRes.newAvailableQty, 740);
  const tierRes = mfg.updateOfferPriceTiers(SAMPLE_OFFER.id, 1_750_000, [{ min_qty: 50, unit_price_tiyin: 1_600_000 }]);
  assert.equal(tierRes.basePriceTiyin, 1_750_000);
  const bidRes = mfg.submitTenderBid("tender-2026-01", 1_550_000);
  assert.equal(bidRes.myBidTiyin, 1_550_000);
  const confirmRes = mfg.confirmIncomingOrderOneClick(mfg.manufacturer.incomingOrders[0]);
  assert.equal(confirmRes.status, "CONFIRMED");
});

test("Web-Portal Buyer 1-Click Add to Cart, Tiered Pricing, Progressive Disclosure Drawer & XSS escaping", () => {
  const buyer = new WebPortalStore("CUSTOMER");
  buyer.setTheme("dark");

  const line1 = buyer.addToCartOneClick(SAMPLE_OFFER, 30);
  assert.equal(line1.unitPriceTiyin, 1_800_000);

  const line2 = buyer.addToCartOneClick(SAMPLE_OFFER, 30);
  assert.equal(line2.quantity, 60);
  assert.equal(line2.unitPriceTiyin, 1_650_000);
  assert.equal(buyer.getCartTotalTiyin(), 99_000_000);

  const closedHtml = renderCabinetHtml(buyer, { offers: [SAMPLE_OFFER] });
  assert.equal(closedHtml.includes("01901001001000001"), false);

  buyer.openDetailsDrawer(SAMPLE_OFFER, "BATCH-OIL-2026-11");
  const openHtml = renderCabinetHtml(buyer, { offers: [SAMPLE_OFFER] });
  assert.equal(openHtml.includes("01901001001000001"), true);
  assert.equal(openHtml.includes("BATCH-OIL-2026-11"), true);

  // XSS Escaping check (Fix #1)
  const xssOffer = {
    ...SAMPLE_OFFER,
    seller_name: 'Seller <script>alert("xss")</script>',
  };
  const safeHtml = renderCabinetHtml(buyer, { offers: [xssOffer] });
  assert.equal(safeHtml.includes("<script>"), false);
  assert.equal(safeHtml.includes("&lt;script&gt;"), true);

  assert.throws(() => assertZeroJargonInText("Escrow to'lovi"), /UI Jargon/);
});

test("Preview Server: Rendered Mobile Buyer HTML & inline <script> parse with zero JS SyntaxError", async () => {
  const port = 3987;
  const serverPath = path.join(__dirname, "../src/preview-server.js");
  const srv = spawn("node", [serverPath], {
    env: { ...process.env, PORT: String(port), HOST: "127.0.0.1" },
    stdio: "pipe",
  });

  try {
    // Wait deterministically for the server ready log instead of a blind sleep
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("Preview server startup timeout")), 4000);
      srv.stdout.on("data", (chunk) => {
        if (String(chunk).includes("running at")) {
          clearTimeout(timeout);
          resolve();
        }
      });
      srv.on("error", reject);
    });

    const html = await new Promise((resolve, reject) => {
      http
        .get(`http://127.0.0.1:${port}/?app=mobile&role=BUYER`, (res) => {
          assert.equal(res.statusCode, 200);
          let body = "";
          res.on("data", (c) => (body += c));
          res.on("end", () => resolve(body));
        })
        .on("error", reject);
    });

    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    assert.ok(scriptMatch, "Rendered HTML must include inline <script>");
    // Must parse as valid JavaScript without SyntaxError (prevents template-literal quote bugs)
    assert.doesNotThrow(() => new Function(scriptMatch[1]));
    assert.match(html, /mobile-splash-loader/);
    assert.match(html, /data-google-icon="factory"/);
    assert.match(scriptMatch[1], /switchMobileTabPanel\("PROFIL", true\)/);
  } finally {
    srv.kill("SIGTERM");
  }
});
