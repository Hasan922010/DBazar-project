/**
 * DBazar Redesigned Interactive UI Preview Server (`http://127.0.0.1:3000`)
 * Crafted with `agency-ux-architect`, `agency-ui-designer`, and `agency-frontend-developer`.
 * Provides full client-side interactivity for:
 * - Light / Dark / System Theme Toggle (`ThemeManager`)
 * - Web-Portal (Manufacturer, Intermediary, Buyer) + interactive "Batafsil" Drawer & 1-Click Cart
 * - Offline-First POS Workstation (Product tiles, F12 Fiscal QR Receipt Modal, F4 1-Click QR Kirim)
 * - Mobile App (4 Bottom Tabs, Buyer "+" Cart, Driver 1-Button "Ombordan oldim" -> "Yo'lga chiqdim" -> "Topshirdim")
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { WebPortalStore, renderCabinetHtml } from "./index.js";
import { OfflinePosDatabase, renderPosScreenHtml } from "../../pos-client/src/index.js";
import {
  MOBILE_CATALOG_PRODUCTS,
  MobileAppController,
  renderMobileScreenHtml,
} from "../../mobile-app/src/index.js";
import { SAMPLE_OFFER } from "../../../packages/shared-utils/src/index.js";
import {
  DBAZAR_LOGO_FULL_SVG,
  DBAZAR_LOGO_MARK_SVG,
  getDbazarLogoSvg,
  getGoogleIconSvg,
} from "../../../packages/ui-tokens/src/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cssPath = path.join(__dirname, "../../../packages/ui-tokens/design-system.css");
const baseCss = fs.readFileSync(cssPath, "utf-8");
const previewCss = baseCss + "\n" + fs.readFileSync(path.join(__dirname, "preview.css"), "utf-8");

const CATALOG_OFFERS = MOBILE_CATALOG_PRODUCTS.slice(0, 3);
const CLIENT_CATALOG_MAP = Object.fromEntries(
  MOBILE_CATALOG_PRODUCTS.map((p) => [
    p.id,
    {
      id: p.id,
      name: p.name,
      sellerName: p.sellerName,
      basePriceTiyin: p.basePriceTiyin,
      tierPriceTiyin: p.tierPriceTiyin,
      tierMinQty: p.price_tiers[p.price_tiers.length - 1].min_qty,
      stepQty: p.minOrderQty,
    },
  ])
);

const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 3000);
const backendPort = Number(process.env.BACKEND_PORT || 8001);

function buildPage(urlObj) {
  const appMode = urlObj.searchParams.get("app") || "web";
  const role = urlObj.searchParams.get("role") || "MANUFACTURER";
  const drawerOpen = urlObj.searchParams.get("drawer") === "1";
  const offline = urlObj.searchParams.get("offline") === "1";

  let viewHtml = "";
  if (appMode === "pos") {
    const pos = new OfflinePosDatabase({
      storeId: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee",
      terminalId: "TERM-BARAKA-01",
      storeName: "Baraka Minimarket Kassa #1",
    });
    pos.isOnline = !offline;
    viewHtml = renderPosScreenHtml(pos, 18_500_000);
  } else if (appMode === "mobile") {
    const mob = new MobileAppController(role === "DRIVER" ? "DRIVER" : "BUYER_OR_AGENT");
    const requestedTab = urlObj.searchParams.get("tab") || "PROFIL";
    const requestedSection = urlObj.searchParams.get("section") || "";
    if (role === "DRIVER") {
      mob.activeDelivery = {
        shipmentId: "99999999-9999-9999-9999-999999999999",
        subOrderId: "88888888-8888-8888-8888-888888888888",
        customerName: "Baraka Minimarket #1",
        customerPhone: "+998904440044",
        address: "Toshkent sh., Chilonzor-9, 14-uy",
        status: "ASSIGNED",
        latMicrodeg: 41311081,
        lngMicrodeg: 69240562,
      };
    } else {
      mob.setActiveTab(requestedTab);
      if (requestedSection) {
        try {
          mob.openProfileSection(requestedSection);
        } catch (_e) {}
      }
      mob.tapAddProduct(SAMPLE_OFFER, 50);
    }
    viewHtml = renderMobileScreenHtml(mob);
  } else {
    const store = new WebPortalStore(role);
    const requestedPortalSection = urlObj.searchParams.get("section") || "";
    if (role === "MANUFACTURER" && requestedPortalSection) {
      try {
        store.setActiveSection(requestedPortalSection);
      } catch (_e) {}
    }
    store.addToCartOneClick(SAMPLE_OFFER, 10);
    if (drawerOpen) store.openDetailsDrawer(SAMPLE_OFFER, "BATCH-OIL-2026-11");
    viewHtml = renderCabinetHtml(store, {
      vmi: {
        total_store_stock_qty: 625,
        total_sold_qty: 248,
        low_stock_alert_count: 2,
        items: [],
      },
      offers: CATALOG_OFFERS,
      autoRestock: [
        {
          product_name: "Birinchi navli bug'doy uni (50 kg qop)",
          current_pos_qty: 4,
          recommended_order_qty: 20,
        },
      ],
    });
  }

  const activeKey = `${appMode}:${role}:${drawerOpen ? "1" : "0"}:${offline ? "1" : "0"}`;

  return `<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <title>DBazar — Minimalistik B2B & Cloud POS</title>
  <link rel="stylesheet" href="/assets/preview.css" />
</head>
<body>
  <div class="preview-switcher">
    <div class="preview-brand">${getDbazarLogoSvg(26)} <span>DBazar</span></div>
    <a href="/?app=web&role=MANUFACTURER" class="${activeKey.startsWith("web:MANUFACTURER") ? "active" : ""} ui-inline-icon">${getGoogleIconSvg("factory", 16)}<span>1. Ishlab chiqaruvchi</span></a>
    <a href="/?app=web&role=INTERMEDIARY" class="${activeKey.startsWith("web:INTERMEDIARY") ? "active" : ""} ui-inline-icon">${getGoogleIconSvg("local_shipping", 16)}<span>2. Distribyutor</span></a>
    <a href="/?app=web&role=CUSTOMER" class="${activeKey === "web:CUSTOMER:0:0" ? "active" : ""} ui-inline-icon">${getGoogleIconSvg("storefront", 16)}<span>3. Xaridor Portali</span></a>
    <a href="/?app=web&role=CUSTOMER&drawer=1" class="${activeKey === "web:CUSTOMER:1:0" ? "active" : ""} ui-inline-icon">${getGoogleIconSvg("description", 16)}<span>3b. Soliq & Partiya Drawer</span></a>
    <a href="/?app=pos" class="${activeKey === "pos:MANUFACTURER:0:0" ? "active" : ""} ui-inline-icon">${getGoogleIconSvg("point_of_sale", 16)}<span>4. POS Kassa (Onlayn)</span></a>
    <a href="/?app=pos&offline=1" class="${activeKey === "pos:MANUFACTURER:0:1" ? "active" : ""} ui-inline-icon">${getGoogleIconSvg("wifi_off", 16)}<span>4b. POS Kassa (Oflayn)</span></a>
    <a href="/?app=mobile&role=BUYER" class="${activeKey.startsWith("mobile:BUYER") ? "active" : ""} ui-inline-icon">${getGoogleIconSvg("smartphone", 16)}<span>5. Mobil (Xaridor)</span></a>
    <a href="/?app=mobile&role=DRIVER" class="${activeKey.startsWith("mobile:DRIVER") ? "active" : ""} ui-inline-icon">${getGoogleIconSvg("local_shipping", 16)}<span>6. Mobil (Haydovchi POD)</span></a>
    <div class="preview-api-links">
      <a href="http://127.0.0.1:${backendPort}/api/v1/openapi.json" target="_blank">OpenAPI 3.1</a>
      <a href="http://127.0.0.1:${backendPort}/healthz/" target="_blank">Healthz</a>
      <a href="http://127.0.0.1:${backendPort}/admin/" target="_blank">Admin</a>
    </div>
  </div>
  ${viewHtml}
  <div id="dbazar-toast" role="status" aria-live="polite"></div>

  <script>
    (function () {
      const toastEl = document.getElementById("dbazar-toast");
      function showToast(msg) {
        if (!toastEl) return;
        toastEl.textContent = msg;
        toastEl.classList.add("visible");
        clearTimeout(window.__toastTimer);
        window.__toastTimer = setTimeout(() => toastEl.classList.remove("visible"), 2800);
      }

      function formatSom(tiyin) {
        const som = Math.round(tiyin / 100);
        return som.toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g, " ") + " so'm";
      }

      function escHtml(v) {
        return String(v == null ? "" : v)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }

      function secureSixDigitOtp() {
        if (window.crypto && window.crypto.getRandomValues) {
          const buf = new Uint32Array(1);
          window.crypto.getRandomValues(buf);
          return String(100000 + (buf[0] % 900000));
        }
        return "482910";
      }

      // 1. Theme Switcher (Light / Dark / System)
      const rootLayout = document.querySelector(".web-portal-layout") || document.documentElement;
      const savedTheme = localStorage.getItem("dbazar-theme");
      if (savedTheme === "dark" || savedTheme === "light") {
        document.documentElement.setAttribute("data-theme", savedTheme);
        if (rootLayout) rootLayout.setAttribute("data-theme", savedTheme);
      }

      document.querySelectorAll(".theme-toggle button").forEach((btn) => {
        btn.addEventListener("click", () => {
          const mode = btn.getAttribute("data-theme") || "light";
          document.querySelectorAll(".theme-toggle button").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          const resolved =
            mode === "system"
              ? window.matchMedia("(prefers-color-scheme: dark)").matches
                ? "dark"
                : "light"
              : mode;
          document.documentElement.setAttribute("data-theme", resolved);
          if (rootLayout) rootLayout.setAttribute("data-theme", resolved);
          localStorage.setItem("dbazar-theme", resolved);
          showToast("Mavzu o'zgartirildi: " + btn.textContent);
        });
      });

      // 2. Web-Portal Interactive Cart & Drawer
      let portalCartTiyin = 18000000;
      document.querySelectorAll('[data-action="add-cart"]').forEach((btn) => {
        btn.addEventListener("click", () => {
          portalCartTiyin += 16500000;
          const totalEl = document.getElementById("portal-cart-total");
          if (totalEl) totalEl.textContent = formatSom(portalCartTiyin);
          showToast("Savatga qo'shildi · Ulgurji chegirma qo'llandi!");
        });
      });

      document.querySelectorAll('[data-action="drawer"]').forEach((btn) => {
        btn.addEventListener("click", () => {
          const url = new URL(window.location.href);
          url.searchParams.set("drawer", url.searchParams.get("drawer") === "1" ? "0" : "1");
          window.location.href = url.toString();
        });
      });

      const closeDrawerBtn = document.querySelector('[data-action="close-drawer"]');
      if (closeDrawerBtn) {
        closeDrawerBtn.addEventListener("click", () => {
          const url = new URL(window.location.href);
          url.searchParams.delete("drawer");
          window.location.href = url.toString();
        });
      }

      // 2b. Manufacturer ("Ishlab chiqaruvchi") 5-Section Navigation, 3-Step Product Wizard & Live Actions
      function switchPortalSection(secKey) {
        document.querySelectorAll(".sidebar li[data-portal-nav]").forEach((li) => {
          li.classList.toggle("active", li.getAttribute("data-portal-nav") === secKey);
        });
        document.querySelectorAll("[data-portal-section]").forEach((sec) => {
          const match = sec.getAttribute("data-portal-section") === secKey;
          sec.classList.toggle("active", match);
          sec.setAttribute("data-section-active", match ? "true" : "false");
        });
        const url = new URL(window.location.href);
        url.searchParams.set("section", secKey);
        window.history.replaceState({}, "", url.toString());
      }

      document.addEventListener("click", (e) => {
        const navEl = e.target.closest("[data-portal-nav]");
        if (navEl && document.querySelector("[data-portal-section]")) {
          e.preventDefault();
          const secKey = navEl.getAttribute("data-portal-nav") || "OVERVIEW";
          switchPortalSection(secKey);
          showToast("Bo'lim ochildi: " + navEl.textContent.trim());
          return;
        }
        const tierJump = e.target.closest('[data-action="mfg-open-tiers"]');
        if (tierJump) {
          switchPortalSection("TIERS");
          showToast("Narx pog'onalari tahrirlash oynasi ochildi");
          return;
        }
        const openWiz = e.target.closest('[data-action="open-mfg-wizard"]');
        if (openWiz) {
          const wiz = document.getElementById("mfg-product-wizard-drawer");
          if (wiz) wiz.classList.add("active");
          return;
        }
        const closeWiz = e.target.closest('[data-action="close-mfg-wizard"]');
        if (closeWiz) {
          const wiz = document.getElementById("mfg-product-wizard-drawer");
          if (wiz) wiz.classList.remove("active");
          return;
        }
        const nextStepBtn = e.target.closest('[data-action="mfg-wiz-next"]');
        if (nextStepBtn) {
          const nextStep = nextStepBtn.getAttribute("data-next-step") || "1";
          document.querySelectorAll("[data-wizard-step]").forEach((el) => {
            el.classList.toggle("active", el.getAttribute("data-wizard-step") === nextStep);
          });
          document.querySelectorAll("[data-wizard-pill]").forEach((el) => {
            el.classList.toggle("active", el.getAttribute("data-wizard-pill") === nextStep);
          });
          return;
        }
        const saveWizBtn = e.target.closest('[data-action="mfg-wiz-save"]');
        if (saveWizBtn) {
          const name = (document.getElementById("mfg-wiz-name")?.value || "Yangi tovar").trim();
          const variant = (document.getElementById("mfg-wiz-variant")?.value || "1 dona").trim();
          const mxik = (document.getElementById("mfg-wiz-mxik")?.value || "").trim();
          const baseSom = Number(document.getElementById("mfg-wiz-base-som")?.value || 14000);
          const tierSom = Number(document.getElementById("mfg-wiz-tier-som")?.value || 12500);
          if (!/^\\d{17}$/.test(mxik)) {
            showToast("Xato: 17 xonali soliq kodi aynan 17 ta raqamdan iborat bo'lishi shart!");
            return;
          }
          const table = document.getElementById("mfg-products-table");
          if (table) {
            const row = document.createElement("div");
            row.className = "table-row";
            row.setAttribute("role", "row");
            row.innerHTML =
              '<div role="cell" class="cell-product"><div class="product-avatar">' +
              escHtml(name.slice(0, 1)) +
              '</div><div><div class="product-title">' +
              escHtml(name) +
              " (" +
              escHtml(variant) +
              ')</div><div class="product-meta">Yangi zavod tovari · Minimal: 10 dona</div></div></div>' +
              '<div role="cell" class="cell-seller"><span class="seller-name">Ombor: 200 dona mavjud</span><span class="status-badge green"><i class="dot green"></i> Tasdiqlangan</span></div>' +
              '<div role="cell" class="cell-price tabular-nums"><div class="base-price">' +
              escHtml(formatSom(baseSom * 100)) +
              '</div><span class="tier-pill tabular-nums">50+ donada: ' +
              escHtml(formatSom(tierSom * 100)) +
              '</span></div><div role="cell" class="cell-actions"><button type="button" class="btn-secondary" data-action="drawer" style="min-height:48px">Batafsil</button></div>';
            table.prepend(row);
          }
          const wiz = document.getElementById("mfg-product-wizard-drawer");
          if (wiz) wiz.classList.remove("active");
          switchPortalSection("PRODUCTS");
          showToast(name + " zavod katalogiga qo'shildi!");
          return;
        }
        const confirmOrdBtn = e.target.closest('[data-action="mfg-confirm-order"]');
        if (confirmOrdBtn) {
          const subId = confirmOrdBtn.getAttribute("data-suborder-id");
          confirmOrdBtn.textContent = "Tasdiqlangan ✓";
          const badge = document.querySelector('[data-order-badge="' + subId + '"]');
          if (badge) {
            badge.className = "status-badge green";
            badge.innerHTML = '<i class="dot green"></i> Tasdiqlandi · EHF tayyor';
          }
          showToast("Buyurtma 1 bosishda tasdiqlandi · Didox elektron hisob-faktura yuborildi!");
          return;
        }
        const saveTierBtn = e.target.closest('[data-action="mfg-save-tier"]');
        if (saveTierBtn) {
          const offerId = saveTierBtn.getAttribute("data-offer-id");
          const inp = document.querySelector('[data-tier-input="' + offerId + '"]');
          const som = Number(inp?.value || 16500);
          showToast("Ulgurji narx pog'onasi saqlandi: " + formatSom(som * 100));
          return;
        }
        const bidBtn = e.target.closest('[data-action="mfg-submit-bid"]');
        if (bidBtn) {
          const tid = bidBtn.getAttribute("data-tender-id");
          const st = document.getElementById("mfg-tender-status-" + tid);
          if (st) st.textContent = "Yuborildi: 15 500 so'm";
          bidBtn.textContent = "Taklif yuborildi ✓";
          showToast("Yopiq tender taklifi (15 500 so'm) xavfsiz yuborildi!");
          return;
        }
        const recvBatchBtn = e.target.closest('[data-action="mfg-receive-batch"]');
        if (recvBatchBtn) {
          const whEl = document.getElementById("mfg-wh-qty-WH-MFG-01");
          if (whEl) {
            const cur = parseInt(whEl.textContent || "540", 10) || 540;
            whEl.textContent = (cur + 200) + " dona";
          }
          showToast("WH-MFG-01 omboriga +200 dona yangi partiya kirim qilindi!");
        }
      });

      // 3. POS Workstation Interactive Tiles, F12 Pay & F4 QR Inbound
      let posTotalTiyin = 18500000;
      document.querySelectorAll('[data-action="pos-tile"]').forEach((tile) => {
        tile.addEventListener("click", () => {
          const price = Number(tile.getAttribute("data-price") || 1500000);
          const name = tile.getAttribute("data-name") || "Tovar";
          posTotalTiyin += price;
          const totalEl = document.getElementById("pos-total-display");
          if (totalEl) totalEl.textContent = formatSom(posTotalTiyin);
          const linesEl = document.getElementById("pos-receipt-lines");
          if (linesEl) {
            const div = document.createElement("div");
            div.className = "receipt-line";
            div.innerHTML =
              "<div><strong>" +
              escHtml(name) +
              '</strong><small class="tabular-nums">1 dona × ' +
              escHtml(formatSom(price)) +
              '</small></div><strong class="tabular-nums">' +
              escHtml(formatSom(price)) +
              "</strong>";
            linesEl.appendChild(div);
          }
          showToast(name + " chekka qo'shildi");
        });
      });

      const posPayBtn = document.querySelector('[data-action="pos-pay"]');
      function triggerPosPay() {
        showToast("Soliq.uz Fiskal QR-chek chop etildi! Jami: " + formatSom(posTotalTiyin));
      }
      if (posPayBtn) posPayBtn.addEventListener("click", triggerPosPay);

      const posQrBtn = document.querySelector('[data-action="pos-qr-inbound"]');
      if (posQrBtn) {
        posQrBtn.addEventListener("click", () => {
          showToast("1 tugmada kirim bajarildi: Yuk xatidagi barcha tovarlar va 17 xonali kodlar bazaga tushdi!");
        });
      }

      window.addEventListener("keydown", (e) => {
        if (e.key === "F12" && posPayBtn) {
          e.preventDefault();
          triggerPosPay();
        }
      });

      // 4. Mobile App Splash / Loading Page auto-dismiss after 3s, then open Mobile Profile ("PROFIL")
      const mobileSplashEl = document.getElementById("mobile-splash-loader");
      if (mobileSplashEl) {
        const currentUrl = new URL(window.location.href);
        const keepSplash = currentUrl.searchParams.get("splash") === "1";
        const hasExplicitSection = Boolean(currentUrl.searchParams.get("section"));
        if (!keepSplash) {
          setTimeout(() => {
            if (!hasExplicitSection && typeof switchMobileTabPanel === "function") {
              switchMobileTabPanel("PROFIL", true);
            }
            mobileSplashEl.classList.add("is-hidden");
            setTimeout(() => {
              mobileSplashEl.remove();
            }, 400);
          }, 3000);
        }
      }

      // 4b. Mobile Buyer "+", Full Interactive Profile Actions, Tiered Cart, Persistence & Driver 1-Button Status Cycling
      const STORAGE_KEY = "dbazar-mobile-buyer-state-v1";
      const CATALOG_MAP = ${JSON.stringify(CLIENT_CATALOG_MAP)};

      let mobileState = {
        fullName: "Azizbek Karimov",
        phone: "+998904440044",
        storeName: "Baraka Minimarket #1",
        address: "Toshkent sh., Chilonzor-9, 14-uy",
        walletTiyin: 450000000,
        creditTiyin: 500000000,
        posCount: 2,
        telemetryOn: true,
        twoFaOn: true,
        payMethod: "WALLET",
        loggedOut: false,
        cart: {
          "11111111-1111-1111-1111-111111111111": 50,
        },
        deliveries: [
          {
            sellerName: "Roison Foods Factory",
            subtotalTiyin: 99000000,
            otpCode: "482910",
            qrToken: "WB-ROISON202611",
            statusLabel: "Yo'lda (15 daqiqada yetib keladi)",
            inbounded: false,
          },
        ],
      };

      try {
        const savedRaw = localStorage.getItem(STORAGE_KEY);
        if (savedRaw) {
          const parsed = JSON.parse(savedRaw);
          if (parsed && typeof parsed === "object") {
            mobileState = Object.assign(mobileState, parsed);
          }
        }
      } catch (_e) {}

      function saveMobileState() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(mobileState));
        } catch (_e) {}
      }

      function computeCartRawTotalTiyin() {
        let sum = 0;
        Object.keys(mobileState.cart).forEach((pid) => {
          const qty = mobileState.cart[pid] || 0;
          const meta = CATALOG_MAP[pid];
          if (meta && qty > 0) {
            const unit = qty >= meta.tierMinQty ? meta.tierPriceTiyin : meta.basePriceTiyin;
            sum += unit * qty;
          }
        });
        return sum;
      }

      function computeCartPayableTiyin() {
        const raw = computeCartRawTotalTiyin();
        if (mobileState.payMethod === "NASIYA" && mobileState.telemetryOn) {
          return Math.round(raw * 0.95);
        }
        return raw;
      }

      function syncMobileDom() {
        const avatarEl = document.getElementById("mobile-profile-avatar");
        const nameEl = document.getElementById("mobile-profile-fullname");
        const phoneEl = document.getElementById("mobile-profile-phone");
        const storeEl = document.getElementById("mobile-profile-store-title");
        const addrEl = document.getElementById("mobile-row-status-address");
        const walletEl = document.getElementById("mobile-row-status-wallet");
        const crEl = document.getElementById("mobile-credit-limit");
        const discEl = document.getElementById("mobile-credit-discount");
        const ordCountEl = document.getElementById("mobile-orders-count");
        const ordOtpEl = document.getElementById("mobile-orders-otp");
        const rowOtpEl = document.getElementById("mobile-row-status-pod-otp");
        const rowQrEl = document.getElementById("mobile-row-status-one-click-qr");
        const posEl = document.getElementById("mobile-row-status-pos-devices");
        const telEl = document.getElementById("mobile-row-status-telemetry-share");
        const twoFaEl = document.getElementById("mobile-row-status-security-2fa");
        const cartTotalEl = document.getElementById("mobile-cart-total");
        const badgeSavatEl = document.getElementById("mobile-tab-badge-SAVAT");
        const badgeOrdersEl = document.getElementById("mobile-tab-badge-BUYURTMALAR");
        const cartListEl = document.getElementById("mobile-cart-items-list");
        const deliveriesListEl = document.getElementById("mobile-deliveries-list");

        if (avatarEl) {
          avatarEl.textContent = mobileState.fullName
            .split(" ")
            .map((p) => p[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
        }
        if (nameEl) nameEl.textContent = mobileState.fullName;
        if (phoneEl) phoneEl.textContent = mobileState.phone;
        if (storeEl) storeEl.textContent = mobileState.storeName;
        const glassStoreEl = document.getElementById("glass-market-store-name");
        const glassWalletEl = document.getElementById("glass-topbar-wallet");
        const uzumQuickWalletEl = document.getElementById("uzum-quick-wallet");
        if (glassStoreEl) glassStoreEl.textContent = mobileState.storeName;
        if (glassWalletEl) glassWalletEl.textContent = formatSom(mobileState.walletTiyin);
        if (uzumQuickWalletEl) uzumQuickWalletEl.textContent = formatSom(mobileState.walletTiyin);
        if (addrEl) addrEl.textContent = mobileState.address;
        if (walletEl) walletEl.textContent = formatSom(mobileState.walletTiyin);
        if (crEl) crEl.textContent = mobileState.telemetryOn ? formatSom(mobileState.creditTiyin) : "0 so'm";
        if (discEl) discEl.textContent = mobileState.telemetryOn ? "5% ulgurji chegirma" : "0% chegirma";
        if (posEl) posEl.textContent = mobileState.posCount + " ta faol";
        if (telEl) telEl.textContent = mobileState.telemetryOn ? "Yoqilgan (2 ta)" : "O'chirilgan";
        if (twoFaEl) twoFaEl.textContent = mobileState.twoFaOn ? "Yoqilgan" : "O'chirilgan";

        const latestDel = mobileState.deliveries[0] || { otpCode: "482910", qrToken: "WB-ROISON202611", inbounded: false };
        if (ordCountEl) ordCountEl.textContent = mobileState.deliveries.length + " ta yo'lda";
        if (ordOtpEl) ordOtpEl.textContent = "Kod: " + latestDel.otpCode;
        if (rowOtpEl) rowOtpEl.textContent = latestDel.otpCode;
        if (rowQrEl) rowQrEl.textContent = latestDel.inbounded ? "Kirim qilindi ✓" : latestDel.qrToken;

        // Also update subview live values
        const svStore = document.getElementById("subview-store-active");
        const svCredit = document.getElementById("subview-credit-value");
        const svWallet = document.getElementById("subview-wallet-value");
        const svOtp = document.getElementById("subview-otp-value");
        const svQr = document.getElementById("subview-qr-value");
        const svPos = document.getElementById("subview-pos-value");
        const svTel = document.getElementById("subview-telemetry-value");
        const svAddr = document.getElementById("subview-address-value");
        const sv2fa = document.getElementById("subview-2fa-value");
        if (svStore) svStore.textContent = mobileState.storeName;
        if (svCredit) svCredit.textContent = mobileState.telemetryOn ? formatSom(mobileState.creditTiyin) : "0 so'm";
        if (svWallet) svWallet.textContent = formatSom(mobileState.walletTiyin);
        if (svOtp) svOtp.textContent = latestDel.otpCode;
        if (svQr) svQr.textContent = latestDel.inbounded ? "Kirim qilindi ✓" : latestDel.qrToken;
        if (svPos) svPos.textContent = mobileState.posCount + " ta faol kassa";
        if (svTel) svTel.textContent = mobileState.telemetryOn ? "Yoqilgan (2 ta)" : "O'chirilgan";
        if (svAddr) svAddr.textContent = mobileState.address;
        if (sv2fa) sv2fa.textContent = mobileState.twoFaOn ? "Yoqilgan" : "O'chirilgan";

        const cartKeys = Object.keys(mobileState.cart).filter((k) => mobileState.cart[k] > 0);
        if (badgeSavatEl) badgeSavatEl.textContent = String(cartKeys.length);
        if (badgeOrdersEl) badgeOrdersEl.textContent = String(mobileState.deliveries.length);
        if (cartTotalEl) cartTotalEl.textContent = formatSom(computeCartPayableTiyin());

        if (cartListEl) {
          if (cartKeys.length === 0) {
            cartListEl.innerHTML = "<div class=\\"rn-empty-note\\">Savatda hozircha tovar yo'q. Tovarlar bo'limidan + tugmasini bosing.</div>";
          } else {
            cartListEl.innerHTML = cartKeys
              .map((pid) => {
                const qty = mobileState.cart[pid];
                const meta = CATALOG_MAP[pid];
                if (!meta) return "";
                const unit = qty >= meta.tierMinQty ? meta.tierPriceTiyin : meta.basePriceTiyin;
                const lineSum = unit * qty;
                return (
                  '<div class="rn-cart-line" data-cart-offer-id="' +
                  escHtml(pid) +
                  '"><div class="rn-cart-line-main"><strong>' +
                  escHtml(meta.name) +
                  '</strong><small class="tabular-nums">' +
                  escHtml(qty) +
                  " birlik × " +
                  escHtml(formatSom(unit)) +
                  (qty >= meta.tierMinQty ? " (Ulgurji chegirma)" : " (Asosiy narx)") +
                  '</small></div><div class="rn-cart-line-controls">' +
                  '<button type="button" class="btn-secondary rn-qty-btn" data-action="mobile-cart-dec" data-product-id="' +
                  escHtml(pid) +
                  '" style="min-height:38px;min-width:38px">-</button>' +
                  '<span class="rn-qty-value tabular-nums">' +
                  escHtml(qty) +
                  "</span>" +
                  '<button type="button" class="btn-secondary rn-qty-btn" data-action="mobile-cart-inc" data-product-id="' +
                  escHtml(pid) +
                  '" style="min-height:38px;min-width:38px">+</button>' +
                  '<button type="button" class="btn-secondary rn-qty-remove" data-action="mobile-cart-remove" data-product-id="' +
                  escHtml(pid) +
                  '" style="min-height:38px;min-width:38px">×</button>' +
                  '</div><strong class="rn-cart-line-sum tabular-nums">' +
                  escHtml(formatSom(lineSum)) +
                  "</strong></div>"
                );
              })
              .join("");
          }
        }

        if (deliveriesListEl) {
          deliveriesListEl.innerHTML = mobileState.deliveries
            .map(
              (d) =>
                '<article class="rn-card bg-white rounded-2xl border border-slate-100 rn-order-card">' +
                '<div class="rn-order-header"><strong>' +
                escHtml(d.sellerName) +
                '</strong><span class="status-badge ' +
                (d.inbounded ? "green" : "yellow") +
                '"><i class="dot ' +
                (d.inbounded ? "green" : "yellow") +
                '"></i><span class="rn-order-status-text">' +
                escHtml(d.inbounded ? "Kassaga kirim qilindi ✓" : d.statusLabel) +
                "</span></span></div>" +
                '<div class="rn-order-sum tabular-nums">Buyurtma summasi: <strong>' +
                escHtml(formatSom(d.subtotalTiyin)) +
                "</strong></div>" +
                '<div class="rn-order-actions-grid">' +
                '<button type="button" class="rn-code-pill otp" data-action="mobile-otp-row" style="min-height:48px">' +
                '<span>Haydovchiga aytiladigan kod</span><strong class="tabular-nums">' +
                escHtml(d.otpCode) +
                "</strong></button>" +
                '<button type="button" class="rn-code-pill qr" data-action="mobile-qr-inbound" style="min-height:48px">' +
                '<span>1 tugmada kirim (QR)</span><strong class="tabular-nums rn-qr-token-text">' +
                escHtml(d.inbounded ? "Kirim qilindi ✓" : d.qrToken) +
                "</strong></button></div></article>"
            )
            .join("");
        }
        saveMobileState();
      }

      syncMobileDom();

      document.querySelectorAll('[data-action="mobile-add"]').forEach((btn) => {
        btn.addEventListener("click", () => {
          const pid = btn.getAttribute("data-product-id") || "11111111-1111-1111-1111-111111111111";
          const meta = CATALOG_MAP[pid];
          const step = meta ? meta.stepQty : 10;
          mobileState.cart[pid] = (mobileState.cart[pid] || 0) + step;
          const newQty = mobileState.cart[pid];
          const unit = meta && newQty >= meta.tierMinQty ? meta.tierPriceTiyin : meta ? meta.basePriceTiyin : 1800000;
          syncMobileDom();
          showToast(
            (meta ? meta.name : "Tovar") +
              " savatga qo'shildi (" +
              newQty +
              " birlik · " +
              formatSom(unit) +
              "/birlik)"
          );
        });
      });

      const cartListContainer = document.getElementById("mobile-cart-items-list");
      if (cartListContainer) {
        cartListContainer.addEventListener("click", (e) => {
          const btn = e.target.closest("button[data-action]");
          if (!btn) return;
          const act = btn.getAttribute("data-action");
          const pid = btn.getAttribute("data-product-id");
          if (!pid || !CATALOG_MAP[pid]) return;
          const step = CATALOG_MAP[pid].stepQty;
          if (act === "mobile-cart-inc") {
            mobileState.cart[pid] = (mobileState.cart[pid] || 0) + step;
          } else if (act === "mobile-cart-dec") {
            const next = (mobileState.cart[pid] || 0) - step;
            if (next <= 0) delete mobileState.cart[pid];
            else mobileState.cart[pid] = next;
          } else if (act === "mobile-cart-remove") {
            delete mobileState.cart[pid];
          }
          syncMobileDom();
        });
      }

      const mobileClearCartBtn = document.querySelector('[data-action="mobile-cart-clear"]');
      if (mobileClearCartBtn) {
        mobileClearCartBtn.addEventListener("click", () => {
          mobileState.cart = {};
          syncMobileDom();
          showToast("Savat tozalandi");
        });
      }

      document.querySelectorAll('[data-action="mobile-pay-method"]').forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll('[data-action="mobile-pay-method"]').forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          mobileState.payMethod = btn.getAttribute("data-method") || "WALLET";
          syncMobileDom();
          showToast(
            mobileState.payMethod === "NASIYA"
              ? "Nasiya limiti tanlandi (5% ulgurji chegirma qo'llandi!)"
              : "Asosiy hamyon tanlandi"
          );
        });
      });

      let activeCategoryFilter = "Barchasi";
      function filterMobileCatalogDom() {
        const q = (document.getElementById("mobile-catalog-search")?.value || "").trim().toLowerCase();
        document.querySelectorAll(".rn-catalog-item").forEach((card) => {
          const name = card.getAttribute("data-product-name") || "";
          const cat = card.getAttribute("data-product-category") || "";
          const catOk = activeCategoryFilter === "Barchasi" || cat === activeCategoryFilter;
          const qOk = !q || name.includes(q);
          card.style.display = catOk && qOk ? "flex" : "none";
        });
      }

      const catalogSearchInput = document.getElementById("mobile-catalog-search");
      if (catalogSearchInput) {
        catalogSearchInput.addEventListener("input", filterMobileCatalogDom);
      }

      document.querySelectorAll('[data-action="mobile-filter-category"]').forEach((pill) => {
        pill.addEventListener("click", () => {
          document.querySelectorAll('[data-action="mobile-filter-category"]').forEach((p) => p.classList.remove("active"));
          pill.classList.add("active");
          activeCategoryFilter = pill.getAttribute("data-category") || "Barchasi";
          filterMobileCatalogDom();
        });
      });

      const mobileEditUserBtn = document.querySelector('[data-action="mobile-edit-user"]');
      if (mobileEditUserBtn) {
        mobileEditUserBtn.addEventListener("click", () => {
          mobileState.fullName =
            mobileState.fullName === "Azizbek Karimov" ? "Azizbek Karimov (Rahbar)" : "Azizbek Karimov";
          mobileState.phone =
            mobileState.phone === "+998904440044" ? "+998907774400" : "+998904440044";
          syncMobileDom();
          showToast("Shaxsiy ma'lumotlar yangilandi: " + mobileState.fullName + " (" + mobileState.phone + ")");
        });
      }

      const mobileTopupBtn = document.querySelector('[data-action="mobile-topup"]');
      if (mobileTopupBtn) {
        mobileTopupBtn.addEventListener("click", () => {
          mobileState.walletTiyin += 100000000;
          syncMobileDom();
          showToast("Asosiy hamyon Payme orqali +1 000 000 so'mga to'ldirildi!");
        });
      }

      const mobileCreditBtn = document.querySelector('[data-action="mobile-evaluate-credit"]');
      if (mobileCreditBtn) {
        mobileCreditBtn.addEventListener("click", () => {
          if (mobileState.telemetryOn) {
            mobileState.creditTiyin += 50000000;
            syncMobileDom();
            showToast("Nasiya limiti kassa aylanmasi asosida oshirildi: " + formatSom(mobileState.creditTiyin));
          } else {
            showToast("Nasiya olish uchun ta'minotchilarga qoldiqni ko'rsatishni yoqing");
          }
        });
      }

      const mobileOrdersBtn = document.querySelector('[data-action="mobile-active-orders"]');
      if (mobileOrdersBtn) {
        mobileOrdersBtn.addEventListener("click", () => {
          switchMobileTabPanel("BUYURTMALAR");
          showToast("Faol buyurtmalar bo'limiga o'tildi (" + mobileState.deliveries.length + " ta yo'lda)");
        });
      }

      document.addEventListener("click", (e) => {
        const otpBtn = e.target.closest('[data-action="mobile-otp-row"]');
        if (otpBtn) {
          const code = mobileState.deliveries[0]?.otpCode || "482910";
          showToast("Haydovchiga aytiladigan 6 xonali tasdiqlash kodi nusxalandi: " + code);
          return;
        }
        const qrBtn = e.target.closest('[data-action="mobile-qr-inbound"]');
        if (qrBtn) {
          mobileState.deliveries.forEach((d) => {
            d.inbounded = true;
          });
          syncMobileDom();
          showToast("Yuk xati 1 tugmada kassaga avtomatik kirim qilindi!");
        }
      });

      const mobileAddPosBtn = document.querySelector('[data-action="mobile-add-pos"]');
      if (mobileAddPosBtn) {
        mobileAddPosBtn.addEventListener("click", () => {
          mobileState.posCount += 1;
          syncMobileDom();
          showToast("Yangi kassa apparati (TERM-BARAKA-0" + mobileState.posCount + ") muvaffaqiyatli bog'landi!");
        });
      }

      const mobileToggleTelemetryBtn = document.querySelector('[data-action="mobile-toggle-telemetry"]');
      if (mobileToggleTelemetryBtn) {
        mobileToggleTelemetryBtn.addEventListener("click", () => {
          mobileState.telemetryOn = !mobileState.telemetryOn;
          syncMobileDom();
          showToast(
            mobileState.telemetryOn
              ? "Qoldiqni ko'rsatish yoqildi: 5% chegirma va Nasiya limiti faollashdi!"
              : "Qoldiqni ko'rsatish o'chirildi"
          );
        });
      }

      const mobileEditAddrBtn = document.querySelector('[data-action="mobile-edit-address"]');
      if (mobileEditAddrBtn) {
        mobileEditAddrBtn.addEventListener("click", () => {
          mobileState.address = mobileState.address.includes("Chilonzor")
            ? "Toshkent sh., Yunusobod-11, 8-uy"
            : "Toshkent sh., Chilonzor-9, 14-uy";
          syncMobileDom();
          showToast("Yetkazib berish manzili yangilandi: " + mobileState.address);
        });
      }

      const mobileToggle2faBtn = document.querySelector('[data-action="mobile-toggle-2fa"]');
      if (mobileToggle2faBtn) {
        mobileToggle2faBtn.addEventListener("click", () => {
          mobileState.twoFaOn = !mobileState.twoFaOn;
          syncMobileDom();
          showToast(mobileState.twoFaOn ? "Ikki bosqichli himoya va PIN yoqildi" : "Ikki bosqichli himoya o'chirildi");
        });
      }

      const mobileSupportBtn = document.querySelector('[data-action="mobile-support"]');
      if (mobileSupportBtn) {
        mobileSupportBtn.addEventListener("click", () => {
          showToast("24/7 Qo'llab-quvvatlash: +998 71 200-00-00 · Murojaat #SUP-101 qabul qilindi!");
        });
      }

      const mobileSafePayBtn = document.querySelector('[data-action="mobile-safe-pay"]');
      if (mobileSafePayBtn) {
        mobileSafePayBtn.addEventListener("click", () => {
          const paid = computeCartPayableTiyin();
          if (paid <= 0) {
            showToast("Savat bo'sh — avval 'Tovarlar' bo'limidan '+' tugmasi bilan tovar qo'shing");
            return;
          }
          if (mobileState.payMethod === "NASIYA") {
            if (!mobileState.telemetryOn || mobileState.creditTiyin < paid) {
              showToast("Nasiya limitida yetarli mablag' yo'q");
              return;
            }
            mobileState.creditTiyin -= paid;
          } else {
            if (mobileState.walletTiyin < paid) {
              showToast("Asosiy hamyonda yetarli mablag' yo'q — '+ To'ldirish' ni bosing");
              return;
            }
            mobileState.walletTiyin -= paid;
          }
          const newOtp = secureSixDigitOtp();
          const newQr = "WB-" + secureSixDigitOtp() + "QR";
          mobileState.deliveries.unshift({
            sellerName: "Roison Foods Factory",
            subtotalTiyin: paid,
            otpCode: newOtp,
            qrToken: newQr,
            statusLabel:
              mobileState.payMethod === "NASIYA"
                ? "Nasiya (5% chegirma) · Yo'lga tayyor"
                : "Xavfsiz to'lovda band · Yo'lga tayyor",
            inbounded: false,
          });
          mobileState.cart = {};
          syncMobileDom();
          switchMobileTabPanel("BUYURTMALAR");
          showToast(
            "Xavfsiz to'lov rasmiylashtirildi (" +
              formatSom(paid) +
              " · Qabul kodi: " +
              newOtp +
              ")"
          );
        });
      }

      const mobileSwitchStoreBtn = document.querySelector('[data-action="mobile-switch-store"]');
      if (mobileSwitchStoreBtn) {
        mobileSwitchStoreBtn.addEventListener("click", () => {
          const isFirst = mobileState.storeName.includes("#1");
          mobileState.storeName = isFirst ? "Baraka Minimarket #2 (Yunusobod)" : "Baraka Minimarket #1";
          mobileState.address = isFirst
            ? "Toshkent sh., Yunusobod-11, 8-uy"
            : "Toshkent sh., Chilonzor-9, 14-uy";
          syncMobileDom();
          showToast("Faol savdo nuqtasi almashtirildi: " + mobileState.storeName);
        });
      }

      function openProfileSubScreen(sectionId) {
        switchMobileTabPanel("PROFIL", false);
        const overviewEl = document.getElementById("mobile-profile-overview");
        if (overviewEl) overviewEl.classList.add("hidden");
        document.querySelectorAll("[data-profile-subview]").forEach((sv) => {
          sv.classList.toggle("active", sv.getAttribute("data-profile-subview") === sectionId);
        });
        const scrollEl = document.querySelector(".rn-scroll-view");
        if (scrollEl) scrollEl.scrollTop = 0;
        const url = new URL(window.location.href);
        url.searchParams.set("tab", "PROFIL");
        url.searchParams.set("section", sectionId);
        window.history.replaceState({}, "", url.toString());
      }

      function closeProfileSubScreen() {
        document.querySelectorAll("[data-profile-subview]").forEach((sv) => sv.classList.remove("active"));
        const overviewEl = document.getElementById("mobile-profile-overview");
        if (overviewEl) overviewEl.classList.remove("hidden");
        const scrollEl = document.querySelector(".rn-scroll-view");
        if (scrollEl) scrollEl.scrollTop = 0;
        const url = new URL(window.location.href);
        url.searchParams.delete("section");
        window.history.replaceState({}, "", url.toString());
      }

      function switchMobileTabPanel(tabKey, resetSubScreen = true) {
        if (resetSubScreen) {
          closeProfileSubScreen();
        }
        document.querySelectorAll("[data-mobile-tab]").forEach((b) => {
          const match = b.getAttribute("data-mobile-tab") === tabKey;
          b.classList.toggle("active", match);
          b.setAttribute("aria-selected", match ? "true" : "false");
        });
        document.querySelectorAll("[data-tab-panel]").forEach((panel) => {
          const isMatch = panel.getAttribute("data-tab-panel") === tabKey;
          panel.classList.toggle("active", isMatch);
          panel.setAttribute("data-panel-active", isMatch ? "true" : "false");
        });
        document.querySelectorAll("[data-only-tab]").forEach((el) => {
          el.classList.toggle("active", el.getAttribute("data-only-tab") === tabKey);
        });
        const safeArea = document.querySelector('[data-rn-component="SafeAreaView"]');
        if (safeArea) safeArea.setAttribute("data-active-tab", tabKey);
        const scrollEl = document.querySelector(".rn-scroll-view");
        if (scrollEl) scrollEl.scrollTop = 0;
        const url = new URL(window.location.href);
        url.searchParams.set("tab", tabKey);
        if (resetSubScreen) url.searchParams.delete("section");
        window.history.replaceState({}, "", url.toString());
      }

      document.addEventListener("click", (e) => {
        const tabBtn = e.target.closest("[data-mobile-tab]");
        if (tabBtn) {
          e.preventDefault();
          const tabKey = tabBtn.getAttribute("data-mobile-tab") || "PROFIL";
          switchMobileTabPanel(tabKey, true);
          showToast("Bo'lim ochildi: " + tabBtn.textContent.trim());
          return;
        }
        const sectionTrigger = e.target.closest("[data-open-section]");
        if (sectionTrigger) {
          e.preventDefault();
          const secId = sectionTrigger.getAttribute("data-open-section");
          if (secId) {
            openProfileSubScreen(secId);
            const title =
              sectionTrigger.querySelector(".rn-row-label, .rn-compact-label, strong")?.textContent || secId;
            showToast(title + " bo'limiga o'tildi");
          }
          return;
        }
        const backBtn = e.target.closest('[data-action="mobile-profile-back"]');
        if (backBtn) {
          e.preventDefault();
          closeProfileSubScreen();
          showToast("Profil asosiy oynasiga qaytildi");
        }
      });

      const mobileLogoutBtn = document.querySelector('[data-action="mobile-logout"]');
      if (mobileLogoutBtn) {
        mobileLogoutBtn.addEventListener("click", () => {
          mobileState.loggedOut = !mobileState.loggedOut;
          saveMobileState();
          const lbl = document.getElementById("mobile-logout-label");
          if (lbl) lbl.textContent = mobileState.loggedOut ? "Qayta kirish (Azizbek Karimov)" : "Hisobdan chiqish";
          showToast(
            mobileState.loggedOut
              ? "Hisobdan xavfsiz chiqildi (DBazar v1.0.0)"
              : "Azizbek Karimov sifatida tizimga qayta kirildi!"
          );
        });
      }

      const driverSteps = ["Ombordan oldim", "Yo'lga chiqdim", "Topshirdim", "Yetkazildi ✓ (To'lov o'tkazildi)"];
      let driverStepIdx = 0;
      const driverBtn = document.querySelector('[data-action="driver-step"]');
      if (driverBtn) {
        driverBtn.addEventListener("click", () => {
          driverStepIdx = Math.min(driverSteps.length - 1, driverStepIdx + 1);
          driverBtn.textContent = driverSteps[driverStepIdx];
          showToast("Haydovchi holati yangilandi: " + driverSteps[driverStepIdx]);
        });
      }
    })();
  </script>
</body>
</html>`;
}

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url || "/", `http://127.0.0.1:${port}`);
  if (urlObj.pathname === "/favicon.svg" || urlObj.pathname === "/assets/dbazar-mark.svg") {
    res.writeHead(200, { "Content-Type": "image/svg+xml; charset=utf-8" });
    res.end(DBAZAR_LOGO_MARK_SVG);
    return;
  }
  if (urlObj.pathname === "/assets/preview.css") {
    res.writeHead(200, { "Content-Type": "text/css; charset=utf-8" });
    res.end(previewCss);
    return;
  }
  if (urlObj.pathname === "/assets/dbazar-logo.svg") {
    res.writeHead(200, { "Content-Type": "image/svg+xml; charset=utf-8" });
    res.end(DBAZAR_LOGO_FULL_SVG);
    return;
  }
  if (urlObj.pathname.startsWith("/api/v1/") || urlObj.pathname === "/healthz/") {
    const proxyReq = http.request(
      {
        hostname: "127.0.0.1",
        port: backendPort,
        path: urlObj.pathname + urlObj.search,
        method: req.method,
        headers: req.headers,
      },
      (proxyRes) => {
        res.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
        proxyRes.pipe(res);
      }
    );
    proxyReq.on("error", () => {
      res.writeHead(502, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error_code: "BACKEND_UNAVAILABLE", message: "Backend server ishlamayapti." }));
    });
    req.pipe(proxyReq);
    return;
  }
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(buildPage(urlObj));
});

server.listen(port, host, () => {
  console.log(`DBazar Frontend Preview Server running at http://${host}:${port}`);
});
