/**
 * DBazar Minimalist Web-Portal (`apps/web-portal`)
 * Strictly follows `.antigravity/skills/ui-minimalist-design/SKILL.md`:
 * - Rule 1.1: Strictly 1 Primary CTA (`[data-primary-cta="true"]`) per screen; all row/secondary buttons use `.btn-secondary` (outline/ghost)
 * - Rule 1.2: Compact 5-item left menu, top search + profile, max 3 KPI cards, clean `border-b` table with <= 5 columns
 * - Rule 1.3: Progressive Disclosure — 17-digit MXIK, Partiya raqami, Yaroqlilik muddati, and Necha kunga yetishi hidden inside "Batafsil" Drawer
 * - Rule 5: Built-in Skeleton loading state, Empty State, and Network Error state ("Aloqa uzildi — qayta urinib ko'ring")
 * - Full 5-section Interactive Manufacturer ("Ishlab chiqaruvchi") Cabinet + 3-Step Product Wizard Drawer
 */
import {
  assertZeroJargonInText,
  designTokens,
  getDbazarLogoSvg,
  getGoogleIconSvg,
  resolveThemeAttribute,
  uzDictionary,
} from "../../../packages/ui-tokens/src/index.js";
import {
  calculateTieredPriceTiyin,
  escapeHtml,
  formatTiyinUzs,
  isValidMxikCode,
} from "../../../packages/shared-utils/src/index.js";

const SIDEBAR_MENUS = {
  MANUFACTURER: ["Asosiy ko'rsatkichlar", "Tovarlar", "Narx pog'onalari", "Dilerlar", "Sozlamalar"],
  INTERMEDIARY: ["Do'konlardagi qoldiq va sotuv", "Kelgan buyurtmalar", "Ombor", "Nasiya daftari", "Sozlamalar"],
  CUSTOMER: ["Tovarlar", "Narxlarni solishtirish", "Savat", "Buyurtmalarim", "Nasiya daftari"],
};

const SIDEBAR_ICONS = {
  MANUFACTURER: ["dashboard", "inventory_2", "sell", "storefront", "settings"],
  INTERMEDIARY: ["analytics", "receipt_long", "warehouse", "menu_book", "settings"],
  CUSTOMER: ["shopping_bag", "compare_arrows", "shopping_cart", "local_shipping", "menu_book"],
};

const ROLE_CTA_ICONS = {
  MANUFACTURER: "add_circle",
  INTERMEDIARY: "check_circle",
  CUSTOMER: "shopping_cart",
};

export const MANUFACTURER_SECTION_KEYS = [
  "OVERVIEW",
  "PRODUCTS",
  "TIERS",
  "DEALERS",
  "SETTINGS",
];

const ROLE_META = {
  MANUFACTURER: {
    badge: "Ishlab chiqaruvchi kabineti",
    orgName: "Roison Foods Factory MChJ",
    subtitle: "Ulgurji narx pog'onalari, zavod ombori va do'konlardagi qoldiq va sotuv tahlili",
    primaryCta: "Tovar qo'shish",
  },
  INTERMEDIARY: {
    badge: "Distribyutor kabineti",
    orgName: "Tashkent Agro Distribyutor",
    subtitle: "Do'konlardagi qoldiq va sotuv hamda kelgan buyurtmalarni 1 bosishda tasdiqlash",
    primaryCta: "Buyurtmani tasdiqlash",
  },
  CUSTOMER: {
    badge: "Xaridor savdo portali",
    orgName: "Baraka Minimarket #1",
    subtitle: "Zavod va dilerlar narxini solishtirib, xavfsiz to'lov orqali buyurtma berish",
    primaryCta: uzDictionary.catalog.addToCart,
  },
};

export class WebPortalStore {
  constructor(role) {
    this.role = role;
    this.theme = "system";
    this.activeSection = "OVERVIEW";
    this.drawer = null;
    this.wizardOpen = false;
    this.wizard = {
      step: 1,
      name: "",
      brand: "",
      variantName: "",
      mxikCode: "",
      barcode: "",
      packagingCoefficient: 1,
      basePriceTiyin: 0,
      tiers: [],
    };
    this.cart = new Map();
    this.confirmedOrderIds = new Set();

    // Full Manufacturer ("Ishlab chiqaruvchi") cabinet state
    this.manufacturer = {
      factoryName: "Roison Foods Factory MChJ",
      stirInn: "301111111",
      kybVerified: true,
      region: "Toshkent",
      didoxAutoEhf: true,
      sellerPayoutBalanceTiyin: 1_240_000_000,
      pendingSafePaymentTiyin: 308_000_000,
      warehouses: [
        {
          code: "WH-MFG-01",
          name: "Roison Markaziy Ombor (Toshkent)",
          region: "Toshkent",
          availableQty: 540,
          reservedQty: 60,
        },
        {
          code: "WH-MFG-02",
          name: "Samarqand Mintaqaviy Ombori",
          region: "Samarqand",
          availableQty: 320,
          reservedQty: 25,
        },
      ],
      incomingOrders: [
        {
          id: "88888888-1111-1111-1111-111111111111",
          buyerName: "Baraka Minimarket #1",
          productSummary: "Kungaboqar yog'i Oliya (1 Litr PET) × 60 dona",
          subtotalAmountTiyin: 99_000_000,
          waybillQrToken: "WB-ROISON202611",
          status: "PAID",
        },
        {
          id: "88888888-2222-2222-2222-222222222222",
          buyerName: "Tashkent Agro Distribyutor",
          productSummary: "Kungaboqar yog'i Oliya (1 Litr PET) × 120 dona",
          subtotalAmountTiyin: 198_000_000,
          waybillQrToken: "WB-ROISON202612",
          status: "PENDING",
        },
      ],
      demandForecast: [
        {
          productName: "Kungaboqar yog'i Oliya (1 Litr PET)",
          region: "Toshkent shahri",
          avgDailySalesQty: 32,
          forecastNext30dQty: 960,
          recommendedProductionQty: 420,
        },
        {
          productName: "Birinchi navli bug'doy uni (50 kg qop)",
          region: "Samarqand viloyati",
          avgDailySalesQty: 18,
          forecastNext30dQty: 540,
          recommendedProductionQty: 220,
        },
      ],
      openTenders: [
        {
          id: "tender-2026-01",
          buyerName: "Korzinka Ulgurji Markazi",
          productName: "Kungaboqar yog'i Oliya (1 Litr PET)",
          targetQty: 1000,
          maxUnitPriceTiyin: 1_650_000,
          myBidTiyin: null,
        },
      ],
      dealers: [
        {
          name: "Tashkent Agro Distribyutor",
          region: "Toshkent",
          storeStockQty: 410,
          monthlySoldQty: 195,
          telemetryAllowed: true,
        },
        {
          name: "Baraka Minimarket #1",
          region: "Toshkent (Chilonzor)",
          storeStockQty: 215,
          monthlySoldQty: 53,
          telemetryAllowed: true,
        },
      ],
      customPriceOverrides: new Map(),
    };
  }

  getSidebarMenu() {
    const items = SIDEBAR_MENUS[this.role];
    if (!items || items.length > 6) {
      throw new Error("UX qoidabuzarligi: Chap menyuda 6 tadan ko'p band bo'lishi mumkin emas.");
    }
    return items;
  }

  setActiveSection(sectionKey) {
    const upper = String(sectionKey || "OVERVIEW").toUpperCase();
    if (this.role === "MANUFACTURER" && !MANUFACTURER_SECTION_KEYS.includes(upper)) {
      throw new Error(`Noma'lum ishlab chiqaruvchi bo'limi: ${sectionKey}`);
    }
    this.activeSection = upper;
    return this.activeSection;
  }

  openProductWizard() {
    this.wizardOpen = true;
    this.wizard.step = 1;
    return true;
  }

  closeProductWizard() {
    this.wizardOpen = false;
    return false;
  }

  setTheme(mode) {
    this.theme = mode;
    return resolveThemeAttribute(mode);
  }

  openDetailsDrawer(offer, batchId = "BATCH-2026-11") {
    this.drawer = {
      isOpen: true,
      productName: `${offer.variant.product_name} (${offer.variant.variant_name})`,
      mxikCode: offer.variant.mxik_code,
      barcode: offer.variant.barcode,
      batchId,
      expiryDate: "2027-08-01",
      daysOfSupply: "14 kunga yetadi",
      packagingCoefficient: offer.variant.packaging_coefficient,
      vatRatePercent: 12,
    };
    return this.drawer;
  }

  closeDetailsDrawer() {
    this.drawer = null;
  }

  submitManufacturerStep1(name, brand, variantName) {
    if (!name || name.trim().length < 2) throw new Error("Tovar nomini kiriting.");
    this.wizard.name = name.trim();
    this.wizard.brand = (brand || "").trim();
    this.wizard.variantName = (variantName || "").trim();
    this.wizard.step = 2;
  }

  submitManufacturerStep2(mxikCode, barcode, packagingCoefficient = 1) {
    if (!isValidMxikCode(mxikCode)) {
      throw new Error("Katalog kodi 17 ta raqamdan iborat bo'lishi shart.");
    }
    this.wizard.mxikCode = mxikCode;
    this.wizard.barcode = (barcode || "").trim();
    this.wizard.packagingCoefficient = Math.max(1, Math.trunc(packagingCoefficient));
    this.wizard.step = 3;
  }

  submitManufacturerStep3(basePriceTiyin, tiers = []) {
    if (!Number.isInteger(basePriceTiyin) || basePriceTiyin <= 0) {
      throw new Error("Narx 0 tiyindan katta butun son bo'lishi shart.");
    }
    this.wizard.basePriceTiyin = basePriceTiyin;
    this.wizard.tiers = tiers;
    this.wizardOpen = false;
    return { ...this.wizard };
  }

  updateOfferPriceTiers(offerId, basePriceTiyin, tiers = []) {
    if (!Number.isInteger(basePriceTiyin) || basePriceTiyin <= 0) {
      throw new Error("Asosiy narx musbat butun tiyinda bo'lishi shart.");
    }
    this.manufacturer.customPriceOverrides.set(offerId, { basePriceTiyin, tiers });
    return { offerId, basePriceTiyin, tiers };
  }

  receiveBatchStock({ warehouseCode = "WH-MFG-01", batchId, qty, expiryDate = "2027-08-01" }) {
    if (!Number.isInteger(qty) || qty <= 0) {
      throw new Error("Kirim miqdori musbat butun son bo'lishi shart.");
    }
    const wh =
      this.manufacturer.warehouses.find((w) => w.code === warehouseCode) ||
      this.manufacturer.warehouses[0];
    wh.availableQty += qty;
    return {
      warehouseCode: wh.code,
      batchId: batchId || "BATCH-2026-12",
      expiryDate,
      newAvailableQty: wh.availableQty,
    };
  }

  submitTenderBid(tenderId, proposedUnitPriceTiyin) {
    if (!Number.isInteger(proposedUnitPriceTiyin) || proposedUnitPriceTiyin <= 0) {
      throw new Error("Taklif narxi musbat butun tiyinda bo'lishi shart.");
    }
    const tender = this.manufacturer.openTenders.find((t) => t.id === tenderId);
    if (!tender) throw new Error("Tender topilmadi.");
    if (proposedUnitPriceTiyin > tender.maxUnitPriceTiyin) {
      throw new Error("Taklif narxi tenderning eng yuqori chegarasidan oshmasligi shart.");
    }
    tender.myBidTiyin = proposedUnitPriceTiyin;
    return { ...tender };
  }

  confirmIncomingOrderOneClick(subOrder) {
    const id = subOrder.id || subOrder.sub_order_id;
    this.confirmedOrderIds.add(id);
    const local = this.manufacturer.incomingOrders.find((o) => o.id === id);
    if (local) local.status = "CONFIRMED";
    return {
      subOrderId: id,
      status: "CONFIRMED",
      formattedTotal: formatTiyinUzs(subOrder.subtotal_amount_tiyin ?? subOrder.subtotalAmountTiyin ?? 0),
    };
  }

  addToCartOneClick(offer, addQty) {
    const stepQty = addQty ?? offer.min_order_qty;
    const existing = this.cart.get(offer.id);
    const nextQty = (existing ? existing.quantity : 0) + stepQty;
    const { unitPriceTiyin, totalPriceTiyin } = calculateTieredPriceTiyin(
      offer.base_price_tiyin,
      offer.price_tiers,
      nextQty
    );

    const line = {
      offerId: offer.id,
      productName: `${offer.variant.product_name} (${offer.variant.variant_name})`,
      sellerName: offer.seller_name,
      quantity: nextQty,
      unitPriceTiyin,
      lineTotalTiyin: totalPriceTiyin,
    };
    this.cart.set(offer.id, line);
    return line;
  }

  getCartTotalTiyin() {
    let total = 0;
    for (const line of this.cart.values()) {
      total += line.lineTotalTiyin;
    }
    return total;
  }
}

export function renderCabinetHtml(store, options = {}) {
  const menuItems = store.getSidebarMenu();
  const meta = ROLE_META[store.role] || ROLE_META.CUSTOMER;
  const isManufacturer = store.role === "MANUFACTURER";
  const activeSec = String(store.activeSection || "OVERVIEW").toUpperCase();

  const kpiCardsHtml = options.vmi
    ? `
      <section class="kpi-grid" aria-label="Asosiy ko'rsatkichlar">
        <article class="kpi-card" data-status="GREEN">
          <div class="kpi-header">
            <span class="ui-inline-icon">${getGoogleIconSvg("inventory_2", 18, "#16A34A")}<span>${escapeHtml(uzDictionary.inventory.storeStock)}</span></span>
            <span class="status-badge green"><i class="dot green"></i> Yetarli</span>
          </div>
          <strong class="tabular-nums">${Number(options.vmi.total_store_stock_qty)} dona</strong>
          <small class="kpi-caption">${escapeHtml(uzDictionary.inventory.daysOfSupply)}: <span class="tabular-nums">14 kun</span></small>
        </article>
        <article class="kpi-card" data-status="YELLOW">
          <div class="kpi-header">
            <span class="ui-inline-icon">${getGoogleIconSvg("trending_up", 18, "#D97706")}<span>${escapeHtml(uzDictionary.inventory.dailySales)}</span></span>
            <span class="status-badge yellow"><i class="dot yellow"></i> Jonli kassa</span>
          </div>
          <strong class="tabular-nums">${Number(options.vmi.total_sold_qty)} dona</strong>
          <small class="kpi-caption">Oxirgi smenada kassadan o'tgan sotuvlar</small>
        </article>
        <article class="kpi-card" data-status="RED">
          <div class="kpi-header">
            <span class="ui-inline-icon">${getGoogleIconSvg("warning", 18, "#DC2626")}<span>${escapeHtml(uzDictionary.inventory.lowStock)}</span></span>
            <span class="status-badge red"><i class="dot red"></i> Yetkazish zarur</span>
          </div>
          <strong class="tabular-nums">${Number(options.vmi.low_stock_alert_count)} ta nuqta</strong>
          <small class="kpi-caption">Avto-buyurtma tayyorlangan do'konlar</small>
        </article>
      </section>
    `
    : "";

  let tableBodyHtml = "";
  if (options.isLoading) {
    tableBodyHtml = `
      <div class="empty-state-box" role="status">
        <p>${escapeHtml(uzDictionary.catalog.loadingSkeleton)}</p>
      </div>`;
  } else if (options.hasNetworkError) {
    tableBodyHtml = `
      <div class="empty-state-box" role="alert">
        <p>${escapeHtml(uzDictionary.offline.networkError)}</p>
      </div>`;
  } else if (!options.offers || options.offers.length === 0) {
    tableBodyHtml = `
      <div class="empty-state-box">
        <p>${escapeHtml(uzDictionary.catalog.emptyCatalog)}</p>
      </div>`;
  } else {
    tableBodyHtml = options.offers
      .map((o) => {
        const bestTier =
          o.price_tiers && o.price_tiers.length > 0
            ? o.price_tiers[o.price_tiers.length - 1]
            : null;
        const tierBadge = bestTier
          ? `<span class="tier-pill tabular-nums">${Number(bestTier.min_qty)}+ donada: ${escapeHtml(formatTiyinUzs(bestTier.unit_price_tiyin))}</span>`
          : "";
        const secondActionBtn = isManufacturer
          ? `<button type="button" class="btn-secondary" data-action="mfg-open-tiers" data-offer-id="${escapeHtml(o.id)}" style="min-height:${designTokens.spacing.minTouchTargetMobilePx}px">Narxni tahrirlash</button>`
          : `<button type="button" class="btn-secondary" data-action="add-cart" data-offer-id="${escapeHtml(o.id)}" style="min-height:${designTokens.spacing.minTouchTargetMobilePx}px">Tanlash</button>`;
        return `
        <div role="row" class="table-row" data-offer-id="${escapeHtml(o.id)}">
          <div role="cell" class="cell-product">
            <div class="product-avatar">${escapeHtml((o.variant.brand || o.variant.product_name || "T").slice(0, 1))}</div>
            <div>
              <div class="product-title">${escapeHtml(o.variant.product_name)} (${escapeHtml(o.variant.variant_name)})</div>
              <div class="product-meta">${escapeHtml(uzDictionary.catalog.productType)} · Minimal: <span class="tabular-nums">${Number(o.min_order_qty)} dona</span></div>
            </div>
          </div>
          <div role="cell" class="cell-seller">
            <span class="seller-name">${escapeHtml(isManufacturer ? "Ombor: 540 dona mavjud" : o.seller_name)}</span>
            <span class="status-badge green"><i class="dot green"></i> Tasdiqlangan</span>
          </div>
          <div role="cell" class="cell-price tabular-nums">
            <div class="base-price">${escapeHtml(formatTiyinUzs(o.base_price_tiyin))}</div>
            ${tierBadge}
          </div>
          <div role="cell" class="cell-actions">
            <button type="button" class="btn-secondary ui-inline-icon" data-action="drawer" data-offer-id="${escapeHtml(o.id)}" style="min-height:${designTokens.spacing.minTouchTargetMobilePx}px">${getGoogleIconSvg("info", 16)}<span>${escapeHtml(uzDictionary.catalog.details)}</span></button>
            ${secondActionBtn}
          </div>
        </div>`;
      })
      .join("");
  }

  const drawerHtml = store.drawer?.isOpen
    ? `
      <aside role="dialog" aria-label="${escapeHtml(uzDictionary.catalog.details)}" class="side-drawer">
        <div class="drawer-header">
          <div>
            <span class="drawer-eyebrow">Qo'shimcha tafsilotlar</span>
            <h3>${escapeHtml(store.drawer.productName)}</h3>
          </div>
          <button type="button" class="btn-secondary drawer-close" data-action="close-drawer">Yopish</button>
        </div>
        <div class="drawer-grid">
          <div class="drawer-item">
            <span>Soliq katalog kodi (17 xona)</span>
            <strong class="tabular-nums">${escapeHtml(store.drawer.mxikCode)}</strong>
          </div>
          <div class="drawer-item">
            <span>Shtrix-kod</span>
            <strong class="tabular-nums">${escapeHtml(store.drawer.barcode)}</strong>
          </div>
          <div class="drawer-item">
            <span>${escapeHtml(uzDictionary.inventory.batchNumber)}</span>
            <strong class="tabular-nums">${escapeHtml(store.drawer.batchId)}</strong>
          </div>
          <div class="drawer-item">
            <span>Yaroqlilik muddati</span>
            <strong class="tabular-nums">${escapeHtml(store.drawer.expiryDate || "2027-08-01")}</strong>
          </div>
          <div class="drawer-item">
            <span>${escapeHtml(uzDictionary.inventory.daysOfSupply)}</span>
            <strong class="tabular-nums">${escapeHtml(store.drawer.daysOfSupply || "14 kun")}</strong>
          </div>
          <div class="drawer-item">
            <span>1 qadoqdagi miqdor</span>
            <strong class="tabular-nums">${Number(store.drawer.packagingCoefficient)} dona</strong>
          </div>
          <div class="drawer-item">
            <span>Soliq stavkasi</span>
            <strong class="tabular-nums">${Number(store.drawer.vatRatePercent)}% (Elektron hisob-faktura tayyor)</strong>
          </div>
        </div>
      </aside>
    `
    : "";

  // 3-Step Manufacturer Product Wizard Drawer (always in DOM for Manufacturer, hidden until "Tovar qo'shish" is clicked)
  const mfgWizardDrawerHtml = isManufacturer
    ? `
      <aside
        id="mfg-product-wizard-drawer"
        role="dialog"
        aria-label="Yangi tovar qo'shish ustasi"
        class="side-drawer mfg-wizard-drawer ${store.wizardOpen ? "active" : ""}"
      >
        <div class="drawer-header">
          <div>
            <span class="drawer-eyebrow">3 bosqichli tovar qo'shish</span>
            <h3>Yangi ulgurji tovar</h3>
          </div>
          <button type="button" class="btn-secondary" data-action="close-mfg-wizard">Yopish</button>
        </div>
        <div class="mfg-step-pills" aria-label="Bosqichlar">
          <span class="mfg-step-pill active" data-wizard-pill="1">1. Tovar</span>
          <span class="mfg-step-pill" data-wizard-pill="2">2. Soliq kodi</span>
          <span class="mfg-step-pill" data-wizard-pill="3">3. Narx</span>
        </div>
        <div class="mfg-wizard-step active" data-wizard-step="1">
          <label class="mfg-field"><span>Tovar nomi</span><input id="mfg-wiz-name" class="mfg-input" type="text" value="Tabiiy olma sharbati 1L" /></label>
          <label class="mfg-field"><span>Brend</span><input id="mfg-wiz-brand" class="mfg-input" type="text" value="Roison" /></label>
          <label class="mfg-field"><span>Qadoq turi</span><input id="mfg-wiz-variant" class="mfg-input" type="text" value="1 Litr TetraPak" /></label>
          <button type="button" class="btn-secondary" data-action="mfg-wiz-next" data-next-step="2" style="min-height:48px">Keyingi bosqich →</button>
        </div>
        <div class="mfg-wizard-step" data-wizard-step="2">
          <label class="mfg-field"><span>17 xonali soliq kodi</span><input id="mfg-wiz-mxik" class="mfg-input tabular-nums" type="text" maxlength="17" value="02009001001000009" /></label>
          <label class="mfg-field"><span>Shtrix-kod</span><input id="mfg-wiz-barcode" class="mfg-input tabular-nums" type="text" value="4780090090099" /></label>
          <label class="mfg-field"><span>1 qadoqdagi miqdor (dona)</span><input id="mfg-wiz-pack" class="mfg-input tabular-nums" type="number" min="1" value="12" /></label>
          <div class="cell-actions">
            <button type="button" class="btn-secondary" data-action="mfg-wiz-next" data-next-step="1" style="min-height:48px">← Orqaga</button>
            <button type="button" class="btn-secondary" data-action="mfg-wiz-next" data-next-step="3" style="min-height:48px">Keyingi bosqich →</button>
          </div>
        </div>
        <div class="mfg-wizard-step" data-wizard-step="3">
          <label class="mfg-field"><span>Asosiy narx (so'm)</span><input id="mfg-wiz-base-som" class="mfg-input tabular-nums" type="number" min="100" value="14000" /></label>
          <label class="mfg-field"><span>50+ donada ulgurji narx (so'm)</span><input id="mfg-wiz-tier-som" class="mfg-input tabular-nums" type="number" min="100" value="12500" /></label>
          <div class="cell-actions">
            <button type="button" class="btn-secondary" data-action="mfg-wiz-next" data-next-step="2" style="min-height:48px">← Orqaga</button>
            <button type="button" class="btn-secondary" data-action="mfg-wiz-save" style="min-height:48px">Katalogga saqlash ✓</button>
          </div>
        </div>
      </aside>
    `
    : "";

  const m = store.manufacturer;
  const manufacturerMainHtml = isManufacturer
    ? `
      <!-- SECTION 1: OVERVIEW (Asosiy ko'rsatkichlar) -->
      <div data-portal-section="OVERVIEW" data-section-active="${activeSec === "OVERVIEW" ? "true" : "false"}" class="portal-section ${activeSec === "OVERVIEW" ? "active" : ""}">
        ${kpiCardsHtml}
        <section class="catalog-card" aria-label="Kelgan buyurtmalar">
          <div class="catalog-card-header">
            <div>
              <h2 class="ui-inline-icon">${getGoogleIconSvg("receipt_long", 20, "#2563EB")}<span>Kelgan ulgurji buyurtmalar</span></h2>
              <p>1 bosishda tasdiqlang — elektron hisob-faktura va yuk xati avtomatik tayyorlanadi</p>
            </div>
            <span class="status-badge green tabular-nums">Hisobda: ${escapeHtml(formatTiyinUzs(m.sellerPayoutBalanceTiyin))}</span>
          </div>
          <div class="clean-table" id="mfg-incoming-orders-table">
            ${m.incomingOrders
              .map(
                (ord) => `
              <div class="table-row" data-suborder-id="${escapeHtml(ord.id)}">
                <div class="cell-product">
                  <div class="product-avatar">${escapeHtml(ord.buyerName.slice(0, 1))}</div>
                  <div>
                    <div class="product-title">${escapeHtml(ord.buyerName)}</div>
                    <div class="product-meta">${escapeHtml(ord.productSummary)} · Yuk xati: <span class="tabular-nums">${escapeHtml(ord.waybillQrToken)}</span></div>
                  </div>
                </div>
                <div class="cell-seller">
                  <span class="status-badge ${ord.status === "CONFIRMED" ? "green" : "yellow"}" data-order-badge="${escapeHtml(ord.id)}">
                    <i class="dot ${ord.status === "CONFIRMED" ? "green" : "yellow"}"></i>
                    ${ord.status === "CONFIRMED" ? "Tasdiqlandi · EHF tayyor" : "Tasdiqlash kutilmoqda"}
                  </span>
                </div>
                <div class="cell-price tabular-nums">
                  <div class="base-price">${escapeHtml(formatTiyinUzs(ord.subtotalAmountTiyin))}</div>
                </div>
                <div class="cell-actions">
                  <button type="button" class="btn-secondary ui-inline-icon" data-action="mfg-confirm-order" data-suborder-id="${escapeHtml(ord.id)}" style="min-height:48px">
                    ${getGoogleIconSvg("check_circle", 16)}<span>${ord.status === "CONFIRMED" ? "Tasdiqlangan ✓" : "Tasdiqlash"}</span>
                  </button>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </section>

        <section class="catalog-card" style="margin-top:24px" aria-label="30 kunlik talab prognozi">
          <div class="catalog-card-header">
            <div>
              <h2 class="ui-inline-icon">${getGoogleIconSvg("auto_graph", 20, "#2563EB")}<span>30 kunlik hududiy talab prognozi</span></h2>
              <p>Do'kon kassalaridagi haqiqiy sotuv tezligi asosida ishlab chiqarish tavsiyasi</p>
            </div>
          </div>
          <div class="clean-table">
            ${m.demandForecast
              .map(
                (f) => `
              <div class="table-row">
                <div class="cell-product">
                  <div>
                    <div class="product-title">${escapeHtml(f.productName)}</div>
                    <div class="product-meta">Hudud: ${escapeHtml(f.region)}</div>
                  </div>
                </div>
                <div class="tabular-nums">Kunlik sotuv: <strong>${f.avgDailySalesQty} dona</strong></div>
                <div class="tabular-nums">30 kunlik talab: <strong>${f.forecastNext30dQty} dona</strong></div>
                <div class="cell-actions">
                  <span class="tier-pill tabular-nums">Ishlab chiqarish: +${f.recommendedProductionQty} dona</span>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </section>
      </div>

      <!-- SECTION 2: PRODUCTS (Tovarlar) -->
      <div data-portal-section="PRODUCTS" data-section-active="${activeSec === "PRODUCTS" ? "true" : "false"}" class="portal-section ${activeSec === "PRODUCTS" ? "active" : ""}">
        <section class="catalog-card">
          <div class="catalog-card-header">
            <div>
              <h2 class="ui-inline-icon">${getGoogleIconSvg("warehouse", 20, "#2563EB")}<span>Zavod tovarlari va ombor qoldig'i</span></h2>
              <p>17 xonali soliq kodi va partiya tafsilotlari "Batafsil" oynasida saqlanadi</p>
            </div>
            <span class="status-badge green tabular-nums">Jami omborda: ${m.warehouses.reduce((a, w) => a + w.availableQty, 0)} dona</span>
          </div>
          <div role="table" aria-label="${escapeHtml(uzDictionary.catalog.products)}" class="clean-table" id="mfg-products-table">
            ${tableBodyHtml}
          </div>
        </section>
      </div>

      <!-- SECTION 3: TIERS (Narx pog'onalari va Tenderlar) -->
      <div data-portal-section="TIERS" data-section-active="${activeSec === "TIERS" ? "true" : "false"}" class="portal-section ${activeSec === "TIERS" ? "active" : ""}">
        <section class="catalog-card" aria-label="Ulgurji narx pog'onalari">
          <div class="catalog-card-header">
            <div>
              <h2 class="ui-inline-icon">${getGoogleIconSvg("sell", 20, "#2563EB")}<span>Ulgurji narx pog'onalari</span></h2>
              <p>Buyurtma hajmiga qarab avtomatik chegirma narxlarini belgilang</p>
            </div>
          </div>
          <div class="clean-table">
            ${(options.offers || [])
              .map((o) => {
                const bestTier = o.price_tiers?.[o.price_tiers.length - 1];
                const bestSom = Math.round((bestTier ? bestTier.unit_price_tiyin : o.base_price_tiyin) / 100);
                return `
              <div class="table-row">
                <div class="cell-product">
                  <div>
                    <div class="product-title">${escapeHtml(o.variant.product_name)} (${escapeHtml(o.variant.variant_name)})</div>
                    <div class="product-meta tabular-nums">Asosiy narx: ${escapeHtml(formatTiyinUzs(o.base_price_tiyin))}</div>
                  </div>
                </div>
                <div class="tabular-nums">Pog'ona: <strong>${bestTier ? `${bestTier.min_qty}+ dona` : "Standart"}</strong></div>
                <div class="cell-price">
                  <input type="number" class="mfg-input tabular-nums" data-tier-input="${escapeHtml(o.id)}" value="${bestSom}" style="max-width:140px" aria-label="Ulgurji narx so'mda" />
                </div>
                <div class="cell-actions">
                  <button type="button" class="btn-secondary" data-action="mfg-save-tier" data-offer-id="${escapeHtml(o.id)}" style="min-height:48px">Narxni saqlash</button>
                </div>
              </div>`;
              })
              .join("")}
          </div>
        </section>

        <section class="catalog-card" style="margin-top:24px" aria-label="Ochiq ulgurji tenderlar">
          <div class="catalog-card-header">
            <div>
              <h2 class="ui-inline-icon">${getGoogleIconSvg("gavel", 20, "#2563EB")}<span>Ochiq ulgurji tenderlar</span></h2>
              <p>Yirik xaridorlarning yopiq narxli buyurtmalariga o'z taklifingizni yuboring</p>
            </div>
          </div>
          <div class="clean-table">
            ${m.openTenders
              .map(
                (t) => `
              <div class="table-row">
                <div class="cell-product">
                  <div>
                    <div class="product-title">${escapeHtml(t.buyerName)} — ${escapeHtml(t.productName)}</div>
                    <div class="product-meta tabular-nums">Hajm: ${t.targetQty} dona · Chegara: ${escapeHtml(formatTiyinUzs(t.maxUnitPriceTiyin))}</div>
                  </div>
                </div>
                <div class="tabular-nums" id="mfg-tender-status-${escapeHtml(t.id)}">${t.myBidTiyin ? `Yuborildi: ${escapeHtml(formatTiyinUzs(t.myBidTiyin))}` : "Ochiq tender"}</div>
                <div></div>
                <div class="cell-actions">
                  <button type="button" class="btn-secondary" data-action="mfg-submit-bid" data-tender-id="${escapeHtml(t.id)}" style="min-height:48px">Taklif yuborish (15 500 so'm)</button>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </section>
      </div>

      <!-- SECTION 4: DEALERS (Dilerlar va Zavod hisobi) -->
      <div data-portal-section="DEALERS" data-section-active="${activeSec === "DEALERS" ? "true" : "false"}" class="portal-section ${activeSec === "DEALERS" ? "active" : ""}">
        <div class="mfg-balance-grid">
          <article class="kpi-card" data-status="GREEN">
            <div class="kpi-header"><span class="ui-inline-icon">${getGoogleIconSvg("account_balance_wallet", 18, "#16A34A")}<span>Yechib olishga tayyor tushum</span></span><span class="status-badge green"><i class="dot green"></i> Hisobda</span></div>
            <strong class="tabular-nums">${escapeHtml(formatTiyinUzs(m.sellerPayoutBalanceTiyin))}</strong>
            <small class="kpi-caption">Yuk yetkazilgach avtomatik o'tkazilgan mablag'</small>
          </article>
          <article class="kpi-card" data-status="YELLOW">
            <div class="kpi-header"><span class="ui-inline-icon">${getGoogleIconSvg("verified_user", 18, "#D97706")}<span>Yetkazilguncha band summa</span></span><span class="status-badge yellow"><i class="dot yellow"></i> Xavfsiz to'lov</span></div>
            <strong class="tabular-nums">${escapeHtml(formatTiyinUzs(m.pendingSafePaymentTiyin))}</strong>
            <small class="kpi-caption">Mijoz 6 xonali kodni tasdiqlagach hisobingizga tushadi</small>
          </article>
        </div>

        <section class="catalog-card" style="margin-top:20px" aria-label="Hamkor dilerlar va do'konlar">
          <div class="catalog-card-header">
            <div>
              <h2 class="ui-inline-icon">${getGoogleIconSvg("storefront", 20, "#2563EB")}<span>Hamkor dilerlar va do'konlar</span></h2>
              <p>Qoldiqni ko'rsatishga ruxsat bergan faol savdo nuqtalari</p>
            </div>
          </div>
          <div class="clean-table">
            ${m.dealers
              .map(
                (d) => `
              <div class="table-row">
                <div class="cell-product">
                  <div class="product-avatar">${escapeHtml(d.name.slice(0, 1))}</div>
                  <div>
                    <div class="product-title">${escapeHtml(d.name)}</div>
                    <div class="product-meta">Hudud: ${escapeHtml(d.region)}</div>
                  </div>
                </div>
                <div class="tabular-nums">Do'kon qoldig'i: <strong>${d.storeStockQty} dona</strong></div>
                <div class="tabular-nums">Oylik sotuv: <strong>${d.monthlySoldQty} dona</strong></div>
                <div class="cell-actions">
                  <span class="status-badge green"><i class="dot green"></i> Ruxsat faol</span>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </section>
      </div>

      <!-- SECTION 5: SETTINGS (Zavod rekvizitlari, Omborlar va Partiya kirim qilish) -->
      <div data-portal-section="SETTINGS" data-section-active="${activeSec === "SETTINGS" ? "true" : "false"}" class="portal-section ${activeSec === "SETTINGS" ? "active" : ""}">
        <section class="catalog-card" aria-label="Zavod rekvizitlari va E-Imzo">
          <div class="catalog-card-header">
            <div>
              <h2 class="ui-inline-icon">${getGoogleIconSvg("verified", 20, "#16A34A")}<span>Zavod rekvizitlari va Elektron imzo</span></h2>
              <p>${escapeHtml(m.factoryName)} · STIR: <span class="tabular-nums">${escapeHtml(m.stirInn)}</span></p>
            </div>
            <span class="status-badge green"><i class="dot green"></i> E-Imzo tasdiqlangan</span>
          </div>
          <div class="clean-table">
            <div class="table-row">
              <div class="cell-product ui-inline-icon">${getGoogleIconSvg("description", 18, "#2563EB")}<strong>Didox elektron hisob-faktura (Avto-chiqarish)</strong></div>
              <div>Buyurtma tasdiqlanganda avtomatik yuboriladi</div>
              <div></div>
              <div class="cell-actions"><span class="status-badge green"><i class="dot green"></i> Yoqilgan</span></div>
            </div>
          </div>
        </section>

        <section class="catalog-card" style="margin-top:24px" aria-label="Zavod omborlari va partiya kirimi">
          <div class="catalog-card-header">
            <div>
              <h2 class="ui-inline-icon">${getGoogleIconSvg("warehouse", 20, "#2563EB")}<span>Zavod omborlari va Partiya kirim qilish</span></h2>
              <p>Yaroqlilik muddati yaqin partiyalar avtomatik birinchi bo'lib chiqariladi</p>
            </div>
            <button type="button" class="btn-secondary ui-inline-icon" data-action="mfg-receive-batch" style="min-height:48px">${getGoogleIconSvg("add_circle", 16)}<span>Partiya kirim qilish (+200 dona)</span></button>
          </div>
          <div class="clean-table">
            ${m.warehouses
              .map(
                (w) => `
              <div class="table-row">
                <div class="cell-product">
                  <div>
                    <div class="product-title">${escapeHtml(w.name)}</div>
                    <div class="product-meta tabular-nums">Kod: ${escapeHtml(w.code)} · Hudud: ${escapeHtml(w.region)}</div>
                  </div>
                </div>
                <div class="tabular-nums">Mavjud: <strong id="mfg-wh-qty-${escapeHtml(w.code)}">${w.availableQty} dona</strong></div>
                <div class="tabular-nums">Zahira: <strong>${w.reservedQty} dona</strong></div>
                <div class="cell-actions"><span class="status-badge green"><i class="dot green"></i> Faol ombor</span></div>
              </div>`
              )
              .join("")}
          </div>
        </section>
      </div>
    `
    : `
        ${kpiCardsHtml}
        <section class="catalog-card">
          <div class="catalog-card-header">
            <div>
              <h2 class="ui-inline-icon">${getGoogleIconSvg("inventory_2", 20, "#2563EB")}<span>${escapeHtml(uzDictionary.catalog.products)} va ulgurji narxlar</span></h2>
              <p>Hajmga qarab narx avtomatik arzonlashadi · Soliq va partiya tafsilotlari "Batafsil" oynasida</p>
            </div>
            <div class="cart-pill tabular-nums" id="portal-cart-summary">
              Savatda: <strong id="portal-cart-total">${escapeHtml(formatTiyinUzs(store.getCartTotalTiyin()))}</strong>
            </div>
          </div>
          <div role="table" aria-label="${escapeHtml(uzDictionary.catalog.products)}" class="clean-table">
            ${tableBodyHtml}
          </div>
        </section>
        ${
          options.autoRestock && options.autoRestock.length > 0
            ? `
        <section class="catalog-card" style="margin-top:24px" aria-label="Avto-buyurtma tavsiyalari">
          <div class="catalog-card-header">
            <div>
              <h2 class="ui-inline-icon">${getGoogleIconSvg("warning", 20, "#DC2626")}<span>${escapeHtml(uzDictionary.inventory.lowStock)}</span></h2>
              <p>Kassa sotuv tezligi asosida tayyorlangan buyurtma loyihasi</p>
            </div>
          </div>
          <div class="clean-table">
            ${options.autoRestock
              .map(
                (item) => `
              <div class="table-row">
                <div class="cell-product">
                  <span class="status-badge red"><i class="dot red"></i> Qoldiq: <span class="tabular-nums">${Number(item.current_pos_qty)} dona</span></span>
                  <strong>${escapeHtml(item.product_name)}</strong>
                </div>
                <div class="tabular-nums">Tavsiya: <strong>${Number(item.recommended_order_qty)} dona</strong></div>
                <div></div>
                <div class="cell-actions">
                  <button type="button" class="btn-secondary" style="min-height:${designTokens.spacing.minTouchTargetMobilePx}px">Tasdiqlash</button>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </section>`
            : ""
        }
    `;

  const roleIcons = SIDEBAR_ICONS[store.role] || SIDEBAR_ICONS.CUSTOMER;
  const ctaIcon = ROLE_CTA_ICONS[store.role] || "shopping_cart";
  const sidebarItemsHtml = menuItems
    .map((label, idx) => {
      const iconSvg = getGoogleIconSvg(roleIcons[idx] || "dashboard", 18);
      if (isManufacturer) {
        const secKey = MANUFACTURER_SECTION_KEYS[idx];
        const isActive = activeSec === secKey;
        return `<li class="${isActive ? "active" : ""}" data-portal-nav="${secKey}"><a href="/?app=web&role=MANUFACTURER&section=${secKey}" data-portal-nav="${secKey}" class="ui-inline-icon">${iconSvg}<span>${escapeHtml(label)}</span></a></li>`;
      }
      return `<li class="${idx === 0 ? "active" : ""} ui-inline-icon" tabindex="0">${iconSvg}<span>${escapeHtml(label)}</span></li>`;
    })
    .join("");

  const html = `
    <div class="web-portal-layout" data-theme="${escapeHtml(resolveThemeAttribute(store.theme))}" data-portal-role="${escapeHtml(store.role)}">
      <nav aria-label="Asosiy menyu" class="sidebar">
        <div class="brand-lockup">
          <div class="brand-logo-wrap">${getDbazarLogoSvg(40)}</div>
          <div>
            <strong>DBazar</strong>
            <span>Ulgurji Savdo Tizimi</span>
          </div>
        </div>
        <div class="role-chip">${escapeHtml(meta.badge)}</div>
        <ul>${sidebarItemsHtml}</ul>
        <div class="sidebar-footer">
          <span class="status-badge green"><i class="dot green"></i> ${escapeHtml(uzDictionary.billing.safePayment)}</span>
        </div>
      </nav>
      <main class="content">
        <header class="topbar">
          <div class="topbar-titles">
            <h1>${escapeHtml(meta.orgName)}</h1>
            <p>${escapeHtml(meta.subtitle)}</p>
          </div>
          <div class="topbar-controls">
            <input type="search" class="portal-search" placeholder="Tovar yoki hamkor qidirish..." aria-label="Qidiruv" />
            <div class="theme-toggle" role="radiogroup" aria-label="Mavzu tanlash">
              <button type="button" data-theme="light" class="${store.theme === "light" ? "active" : ""} ui-inline-icon">${getGoogleIconSvg("light_mode", 15)}<span>Yorug'</span></button>
              <button type="button" data-theme="dark" class="${store.theme === "dark" ? "active" : ""} ui-inline-icon">${getGoogleIconSvg("dark_mode", 15)}<span>Tungi</span></button>
              <button type="button" data-theme="system" class="${store.theme === "system" ? "active" : ""} ui-inline-icon">${getGoogleIconSvg("contrast", 15)}<span>Avto</span></button>
            </div>
            <button type="button" class="btn-primary-cta ui-inline-icon" data-primary-cta="true" ${isManufacturer ? 'data-action="open-mfg-wizard"' : ""} style="min-height:${designTokens.spacing.minTouchTargetMobilePx}px">
              ${getGoogleIconSvg(ctaIcon, 18)}<span>${escapeHtml(meta.primaryCta)}</span>
            </button>
          </div>
        </header>
        ${manufacturerMainHtml}
        ${drawerHtml}
        ${mfgWizardDrawerHtml}
      </main>
    </div>
  `;

  assertZeroJargonInText(html.replace(/<[^>]+>/g, " "));
  return html;
}
