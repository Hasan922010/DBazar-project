/**
 * DBazar Minimalist Mobile Application (`apps/mobile-app`)
 * Full 4-Tab Mobile Buyer Experience ("Tovarlar", "Savat", "Buyurtmalar", "Profil") + Driver GPS/POD Mode.
 * Redesigned to Telegram / Payme / Uzum UX standards using React Native (Expo + NativeWind + lucide-react-native)
 * and strictly adhering to `.antigravity/skills/ui-minimalist-design/SKILL.md`:
 * - Soft gray background (`#F8FAFC`), white rounded cards (`bg-white rounded-2xl border border-slate-100`), `SafeAreaView` & `ScrollView`
 * - All 4 Bottom Tabs ("Tovarlar", "Savat", "Buyurtmalar", "Profil") have dedicated interactive screens (`[data-tab-panel]`)
 * - Top profile card: Avatar, Full Name, Phone number, green "Tasdiqlangan" badge, and Organization/Store selector panel
 * - Two side-by-side compact cards: "Nasiya limiti" (`tabular-nums`) and "Faol buyurtmalar"
 * - Grouped Lists: >= 52px row height (`min-h-[52px]`), left soft circular `lucide-react-native` icon, plain Uzbek text, right status + `ChevronRight`
 * - `Pressable` (`active:bg-slate-50`), generous `paddingBottom` (`120px`) above 4 Bottom Tabs, "Hisobdan chiqish" button, and "DBazar v1.0.0"
 * - Strictly 1 Primary CTA (`[data-primary-cta="true"]`) per screen placed in the bottom Thumb Zone (`data-thumb-zone="true"`)
 */
import crypto from "node:crypto";
import {
  assertZeroJargonInText,
  designTokens,
  getDbazarLogoSvg,
  uzDictionary,
} from "../../../packages/ui-tokens/src/index.js";
import {
  SAMPLE_OFFER,
  calculateTieredPriceTiyin,
  escapeHtml,
  formatTiyinUzs,
} from "../../../packages/shared-utils/src/index.js";

export const MOBILE_BOTTOM_TABS = [
  uzDictionary.catalog.products,
  "Savat",
  "Buyurtmalar",
  "Profil",
];

export const MOBILE_APP_VERSION = "DBazar v1.0.0";

export const MOBILE_CATALOG_CATEGORIES = [
  "Barchasi",
  "Yog'-moy",
  "Un va don",
  "Shakar",
  "Ichimliklar",
  "Sut mahsulotlari",
];

export const MOBILE_CATALOG_PRODUCTS = [
  {
    id: SAMPLE_OFFER.id,
    name: "Kungaboqar yog'i Oliya (1 Litr PET)",
    shortName: "Oliya yog'i 1L",
    seller_name: "Roison Foods Factory",
    sellerName: "Roison Foods Factory",
    category: "Yog'-moy",
    discountBadge: "-8% ulgurji",
    visualGradient: "linear-gradient(135deg, rgba(251, 191, 36, 0.28), rgba(245, 158, 11, 0.12))",
    visualSymbol: "🌻",
    base_price_tiyin: 1_800_000,
    basePriceTiyin: 1_800_000,
    tierLabel: "50+ donada: 16 500 so'm",
    tierPriceTiyin: 1_650_000,
    min_order_qty: 10,
    minOrderQty: 10,
    price_tiers: [
      { min_qty: 10, max_qty: 49, unit_price_tiyin: 1_800_000 },
      { min_qty: 50, max_qty: null, unit_price_tiyin: 1_650_000 },
    ],
    variant: SAMPLE_OFFER.variant,
  },
  {
    id: "22222222-1111-1111-1111-111111111111",
    name: "Birinchi navli bug'doy uni (50 kg qop)",
    shortName: "Bug'doy uni 50kg",
    seller_name: "Tashkent Agro Distribyutor",
    sellerName: "Tashkent Agro Distribyutor",
    category: "Un va don",
    discountBadge: "-5% ulgurji",
    visualGradient: "linear-gradient(135deg, rgba(59, 130, 246, 0.24), rgba(99, 102, 241, 0.12))",
    visualSymbol: "🌾",
    base_price_tiyin: 22_000_000,
    basePriceTiyin: 22_000_000,
    tierLabel: "10+ qopda: 210 000 so'm",
    tierPriceTiyin: 21_000_000,
    min_order_qty: 2,
    minOrderQty: 2,
    price_tiers: [{ min_qty: 10, max_qty: null, unit_price_tiyin: 21_000_000 }],
    variant: {
      id: "33333333-4444-4444-4444-444444444444",
      product_id: "44444444-5555-5555-5555-555555555555",
      product_name: "Birinchi navli bug'doy uni",
      brand: "Don",
      sku: "UN-50KG",
      variant_name: "50 kg qop",
      mxik_code: "01101002001000002",
      barcode: "4780020020022",
      unit_type: "KG",
      packaging_coefficient: 1,
      weight_grams: 50000,
    },
  },
  {
    id: "33333333-1111-1111-1111-111111111111",
    name: "Oq Kristall Shakar (25 kg qop)",
    shortName: "Kristall Shakar 25kg",
    seller_name: "Xorazm Shakar Zavodi",
    sellerName: "Xorazm Shakar Zavodi",
    category: "Shakar",
    discountBadge: "-5% ulgurji",
    visualGradient: "linear-gradient(135deg, rgba(16, 185, 129, 0.24), rgba(6, 182, 212, 0.12))",
    visualSymbol: "🧊",
    base_price_tiyin: 32_500_000,
    basePriceTiyin: 32_500_000,
    tierLabel: "20+ qopda: 310 000 so'm",
    tierPriceTiyin: 31_000_000,
    min_order_qty: 5,
    minOrderQty: 5,
    price_tiers: [{ min_qty: 20, max_qty: null, unit_price_tiyin: 31_000_000 }],
    variant: {
      id: "33333333-6666-6666-6666-666666666666",
      product_id: "44444444-7777-7777-7777-777777777777",
      product_name: "Oq Kristall Shakar",
      brand: "Xorazm",
      sku: "SHAKAR-25KG",
      variant_name: "25 kg qop",
      mxik_code: "01701001001000003",
      barcode: "4780030030033",
      unit_type: "KG",
      packaging_coefficient: 1,
      weight_grams: 25000,
    },
  },
  {
    id: "44444444-1111-1111-1111-111111111111",
    name: "Chortoq Mineral Suvi (1.5L × 6 dona)",
    shortName: "Chortoq 1.5L (6x)",
    seller_name: "Chortoq Ichimliklar",
    sellerName: "Chortoq Ichimliklar",
    category: "Ichimliklar",
    discountBadge: "-10% ulgurji",
    visualGradient: "linear-gradient(135deg, rgba(14, 165, 233, 0.26), rgba(37, 99, 235, 0.12))",
    visualSymbol: "💧",
    base_price_tiyin: 3_600_000,
    basePriceTiyin: 3_600_000,
    tierLabel: "20+ blokda: 32 400 so'm",
    tierPriceTiyin: 3_240_000,
    min_order_qty: 5,
    minOrderQty: 5,
    price_tiers: [{ min_qty: 20, max_qty: null, unit_price_tiyin: 3_240_000 }],
    variant: {
      id: "33333333-8888-8888-8888-888888888888",
      product_id: "44444444-8888-8888-8888-888888888888",
      product_name: "Chortoq Mineral Suvi",
      brand: "Chortoq",
      sku: "CHORTOQ-6X",
      variant_name: "6 dona blok",
      mxik_code: "02201001001000004",
      barcode: "4780040040044",
      unit_type: "BLOCK",
      packaging_coefficient: 6,
      weight_grams: 9000,
    },
  },
  {
    id: "55555555-1111-1111-1111-111111111111",
    name: "Musaffo Sut 3.2% (1L × 12 dona quti)",
    shortName: "Musaffo Sut (12x)",
    seller_name: "Toshkent Sut Zavodi",
    sellerName: "Toshkent Sut Zavodi",
    category: "Sut mahsulotlari",
    discountBadge: "-7% ulgurji",
    visualGradient: "linear-gradient(135deg, rgba(168, 85, 247, 0.22), rgba(59, 130, 246, 0.10))",
    visualSymbol: "🥛",
    base_price_tiyin: 14_400_000,
    basePriceTiyin: 14_400_000,
    tierLabel: "10+ qutida: 134 000 so'm",
    tierPriceTiyin: 13_400_000,
    min_order_qty: 2,
    minOrderQty: 2,
    price_tiers: [{ min_qty: 10, max_qty: null, unit_price_tiyin: 13_400_000 }],
    variant: {
      id: "33333333-9999-9999-9999-999999999999",
      product_id: "44444444-9999-9999-9999-999999999999",
      product_name: "Musaffo Sut 3.2%",
      brand: "Musaffo",
      sku: "MUSAFFO-12X",
      variant_name: "12 dona quti",
      mxik_code: "00401001001000005",
      barcode: "4780050050055",
      unit_type: "BOX",
      packaging_coefficient: 12,
      weight_grams: 12000,
    },
  },
  {
    id: "66666666-1111-1111-1111-111111111111",
    name: "Xorazm Lazer Guruch (25 kg qop)",
    shortName: "Lazer Guruch 25kg",
    seller_name: "Xorazm Don Eksport",
    sellerName: "Xorazm Don Eksport",
    category: "Un va don",
    discountBadge: "-6% ulgurji",
    visualGradient: "linear-gradient(135deg, rgba(244, 114, 182, 0.22), rgba(251, 146, 60, 0.12))",
    visualSymbol: "🍚",
    base_price_tiyin: 46_000_000,
    basePriceTiyin: 46_000_000,
    tierLabel: "5+ qopda: 432 000 so'm",
    tierPriceTiyin: 43_200_000,
    min_order_qty: 1,
    minOrderQty: 1,
    price_tiers: [{ min_qty: 5, max_qty: null, unit_price_tiyin: 43_200_000 }],
    variant: {
      id: "33333333-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
      product_id: "44444444-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
      product_name: "Xorazm Lazer Guruch",
      brand: "Xorazm",
      sku: "GURUCH-25KG",
      variant_name: "25 kg qop",
      mxik_code: "01006001001000006",
      barcode: "4780060060066",
      unit_type: "KG",
      packaging_coefficient: 1,
      weight_grams: 25000,
    },
  },
];

const LUCIDE_CHEVRON_RIGHT_SVG = `<svg class="rn-chevron" data-lucide="ChevronRight" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`;

const LUCIDE_ICONS = {
  ShieldCheck: `<svg data-lucide="ShieldCheck" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>`,
  Building2: `<svg data-lucide="Building2" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg>`,
  Wallet: `<svg data-lucide="Wallet" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
  Package: `<svg data-lucide="Package" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/></svg>`,
  KeyRound: `<svg data-lucide="KeyRound" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/></svg>`,
  QrCode: `<svg data-lucide="QrCode" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/></svg>`,
  MonitorSmartphone: `<svg data-lucide="MonitorSmartphone" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h8"/><path d="M10 19v-3.96 3.15"/><path d="M7 19h5"/><rect width="6" height="10" x="16" y="12" rx="2"/></svg>`,
  Share2: `<svg data-lucide="Share2" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0D9488" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>`,
  MapPin: `<svg data-lucide="MapPin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0284C7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>`,
  Lock: `<svg data-lucide="Lock" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  HelpCircle: `<svg data-lucide="HelpCircle" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>`,
  LogOut: `<svg data-lucide="LogOut" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>`,
  ShoppingBag: `<svg data-lucide="ShoppingBag" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  ShoppingCart: `<svg data-lucide="ShoppingCart" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>`,
  PackageTab: `<svg data-lucide="Package" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/></svg>`,
  User: `<svg data-lucide="User" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  Sparkles: `<svg data-lucide="Sparkles" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FEF08A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/></svg>`,
  Pencil: `<svg data-lucide="Pencil" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/></svg>`,
  Phone: `<svg data-lucide="Phone" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  ArrowLeft: `<svg data-lucide="ArrowLeft" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>`,
};

export class MobileAppController {
  constructor(mode = "BUYER_OR_AGENT") {
    this.mode = mode;
    this.activeTab = "PROFIL";
    this.activeProfileSection = null;
    this.paymentMethod = "WALLET";
    this.isOnline = true;
    this.isAuthenticated = true;
    this.cart = new Map();
    this.offlineQueue = [];
    this.activeDelivery = null;

    // Complete Mobile Buyer (Xaridor) Profile state (Telegram / Payme / Uzum standard)
    this.buyerProfile = {
      fullName: "Azizbek Karimov",
      phone: "+998904440044",
      storeName: "Baraka Minimarket #1",
      legalName: "Baraka Savdo YaTT",
      stirInn: "304444444",
      kybVerified: true,
      region: "Toshkent",
      deliveryAddress: "Toshkent sh., Chilonzor-9, 14-uy",
      walletBalanceTiyin: 450_000_000,
      creditLimitTiyin: 500_000_000,
      discountTierBps: 500,
      activeSafePaymentTiyin: 209_000_000,
      posStoresCount: 2,
      telemetryPermissionsCount: 2,
      telemetrySharingEnabled: true,
      is2faEnabled: true,
      walletHistory: [
        {
          id: "topup-init",
          provider: "PAYME",
          amountTiyin: 450_000_000,
          createdAt: "2026-11-27T08:00:00Z",
        },
      ],
      posStores: [
        {
          id: "pos-1",
          name: "Baraka Kassa #1",
          terminalId: "TERM-BARAKA-01",
          address: "Toshkent sh., Chilonzor-9, 14-uy",
          isActive: true,
        },
        {
          id: "pos-2",
          name: "Baraka Kassa #2",
          terminalId: "TERM-BARAKA-02",
          address: "Toshkent sh., Yunusobod-11, 8-uy",
          isActive: true,
        },
      ],
      availableStores: [
        {
          id: "store-1",
          storeName: "Baraka Minimarket #1",
          legalName: "Baraka Savdo YaTT",
          stirInn: "304444444",
          region: "Toshkent",
          deliveryAddress: "Toshkent sh., Chilonzor-9, 14-uy",
        },
        {
          id: "store-2",
          storeName: "Baraka Minimarket #2 (Yunusobod)",
          legalName: "Baraka Savdo YaTT",
          stirInn: "304444444",
          region: "Toshkent",
          deliveryAddress: "Toshkent sh., Yunusobod-11, 8-uy",
        },
      ],
      supportTickets: [],
      activeDeliveries: [
        {
          subOrderId: "88888888-8888-8888-8888-888888888888",
          sellerName: "Roison Foods Factory",
          status: "IN_TRANSIT",
          statusLabel: "Yo'lda (15 daqiqada yetib keladi)",
          subtotalAmountTiyin: 99_000_000,
          waybillQrToken: "WB-ROISON202611",
          podOtpCode: "482910",
          isPosInbounded: false,
        },
      ],
    };
  }

  getBottomTabs() {
    if (MOBILE_BOTTOM_TABS.length > 4) {
      throw new Error("Mobil UX qoidabuzarligi: Pastki menyuda 4 tadan ko'p tab bo'lishi mumkin emas.");
    }
    return MOBILE_BOTTOM_TABS;
  }

  setActiveTab(tab) {
    const allowed = ["TOVARLAR", "SAVAT", "BUYURTMALAR", "PROFIL"];
    const upper = String(tab).toUpperCase();
    if (!allowed.includes(upper)) {
      throw new Error(`Noma'lum mobil tab: ${tab}`);
    }
    this.activeTab = tab;
    this.activeProfileSection = null;
    return this.activeTab;
  }

  openProfileSection(sectionId) {
    const allowedSections = [
      "store-switcher",
      "nasiya-credit",
      "wallet",
      "pod-otp",
      "one-click-qr",
      "pos-devices",
      "telemetry-share",
      "address",
      "security-2fa",
      "support",
    ];
    if (!allowedSections.includes(sectionId)) {
      throw new Error(`Noma'lum profil bo'limi: ${sectionId}`);
    }
    this.activeTab = "PROFIL";
    this.activeProfileSection = sectionId;
    return this.activeProfileSection;
  }

  closeProfileSection() {
    this.activeProfileSection = null;
    return null;
  }

  switchBuyerStore(storeId) {
    const target =
      this.buyerProfile.availableStores.find((s) => s.id === storeId) ||
      this.buyerProfile.availableStores.find((s) => s.storeName !== this.buyerProfile.storeName) ||
      this.buyerProfile.availableStores[0];
    if (target) {
      this.buyerProfile.storeName = target.storeName;
      this.buyerProfile.legalName = target.legalName;
      this.buyerProfile.stirInn = target.stirInn;
      this.buyerProfile.region = target.region;
      this.buyerProfile.deliveryAddress = target.deliveryAddress;
    }
    return { ...this.buyerProfile };
  }

  addBuyerPosStore({ name, terminalId, address }) {
    if (!name || name.trim().length < 2) {
      throw new Error("Kassa nomi kamida 2 ta belgidan iborat bo'lishi shart.");
    }
    const newPos = {
      id: `pos-${this.buyerProfile.posStores.length + 1}`,
      name: name.trim(),
      terminalId: (terminalId || `TERM-BARAKA-0${this.buyerProfile.posStores.length + 1}`).trim(),
      address: (address || this.buyerProfile.deliveryAddress).trim(),
      isActive: true,
    };
    this.buyerProfile.posStores.push(newPos);
    this.buyerProfile.posStoresCount = this.buyerProfile.posStores.filter((s) => s.isActive).length;
    return newPos;
  }

  triggerOneClickInboundByQr(waybillQrToken) {
    const target =
      this.buyerProfile.activeDeliveries.find((d) => d.waybillQrToken === waybillQrToken) ||
      this.buyerProfile.activeDeliveries[0];
    if (!target) {
      throw new Error("Yuk xati topilmadi.");
    }
    target.isPosInbounded = true;
    target.status = "DELIVERED";
    target.statusLabel = "Kassaga kirim qilindi ✓";
    return { ...target };
  }

  toggleTelemetrySharing(enabled) {
    const nextState = enabled !== undefined ? Boolean(enabled) : !this.buyerProfile.telemetrySharingEnabled;
    this.buyerProfile.telemetrySharingEnabled = nextState;
    this.buyerProfile.telemetryPermissionsCount = nextState ? 2 : 0;
    this.buyerProfile.discountTierBps = nextState ? 500 : 0;
    this.buyerProfile.creditLimitTiyin = nextState ? 500_000_000 : 0;
    return {
      telemetrySharingEnabled: this.buyerProfile.telemetrySharingEnabled,
      telemetryPermissionsCount: this.buyerProfile.telemetryPermissionsCount,
      discountTierBps: this.buyerProfile.discountTierBps,
      creditLimitTiyin: this.buyerProfile.creditLimitTiyin,
    };
  }

  toggleBuyer2fa(enabled) {
    const nextState = enabled !== undefined ? Boolean(enabled) : !this.buyerProfile.is2faEnabled;
    this.buyerProfile.is2faEnabled = nextState;
    return this.buyerProfile.is2faEnabled;
  }

  evaluateBuyerCreditLimit() {
    if (!this.buyerProfile.telemetrySharingEnabled || this.buyerProfile.telemetryPermissionsCount === 0) {
      this.buyerProfile.creditLimitTiyin = 0;
      this.buyerProfile.discountTierBps = 0;
    } else {
      const completedBonus =
        this.buyerProfile.activeDeliveries.filter((d) => d.isPosInbounded).length * 50_000_000;
      this.buyerProfile.creditLimitTiyin = 500_000_000 + completedBonus;
      this.buyerProfile.discountTierBps = 500;
    }
    return {
      creditLimitTiyin: this.buyerProfile.creditLimitTiyin,
      discountTierBps: this.buyerProfile.discountTierBps,
    };
  }

  requestSupportTicket(message = "Kassa va buyurtma bo'yicha yordam") {
    const ticket = {
      ticketId: `SUP-${this.buyerProfile.supportTickets.length + 101}`,
      message: message.trim(),
      status: "OPEN",
      supportPhone: "+998 71 200-00-00",
    };
    this.buyerProfile.supportTickets.push(ticket);
    return ticket;
  }

  updateBuyerProfile(updates = {}) {
    if (updates.fullName !== undefined) {
      this.buyerProfile.fullName = updates.fullName.trim();
    }
    if (updates.phone !== undefined) {
      this.buyerProfile.phone = updates.phone.trim();
    }
    if (updates.storeName !== undefined) {
      if (updates.storeName.trim().length < 2) {
        throw new Error("Do'kon nomi kamida 2 ta belgidan iborat bo'lishi shart.");
      }
      this.buyerProfile.storeName = updates.storeName.trim();
    }
    if (updates.deliveryAddress !== undefined) {
      this.buyerProfile.deliveryAddress = updates.deliveryAddress.trim();
    }
    if (updates.region !== undefined) {
      this.buyerProfile.region = updates.region.trim();
    }
    if (updates.is2faEnabled !== undefined) {
      this.buyerProfile.is2faEnabled = Boolean(updates.is2faEnabled);
    }
    if (updates.telemetryPermissionsCount !== undefined) {
      this.buyerProfile.telemetryPermissionsCount = Math.max(0, Math.trunc(updates.telemetryPermissionsCount));
      this.buyerProfile.telemetrySharingEnabled = this.buyerProfile.telemetryPermissionsCount > 0;
      this.buyerProfile.discountTierBps = this.buyerProfile.telemetryPermissionsCount > 0 ? 500 : 0;
      this.buyerProfile.creditLimitTiyin =
        this.buyerProfile.telemetryPermissionsCount > 0 ? 500_000_000 : 0;
    }
    return { ...this.buyerProfile };
  }

  topupBuyerWallet(amountTiyin, provider = "PAYME") {
    if (!Number.isInteger(amountTiyin) || amountTiyin <= 0) {
      throw new Error("To'ldirish summasi musbat butun tiyin bo'lishi shart.");
    }
    this.buyerProfile.walletBalanceTiyin += amountTiyin;
    this.buyerProfile.walletHistory.unshift({
      id: `topup-${this.buyerProfile.walletHistory.length + 1}`,
      provider,
      amountTiyin,
      createdAt: new Date().toISOString(),
    });
    return this.buyerProfile.walletBalanceTiyin;
  }

  logoutBuyer() {
    this.isAuthenticated = false;
    this.cart.clear();
    return { loggedOut: true, version: MOBILE_APP_VERSION };
  }

  loginBuyer({ fullName, phone } = {}) {
    this.isAuthenticated = true;
    if (fullName) this.buyerProfile.fullName = fullName.trim();
    if (phone) this.buyerProfile.phone = phone.trim();
    return { isAuthenticated: true, profile: { ...this.buyerProfile } };
  }

  getProfileGroupedSections() {
    const p = this.buyerProfile;
    const latestDelivery = p.activeDeliveries[0] || {
      podOtpCode: "482910",
      waybillQrToken: "WB-ROISON202611",
      isPosInbounded: false,
    };
    return [
      {
        groupTitle: "Moliya, Qabul va Kassa",
        items: [
          {
            id: "wallet",
            icon: "Wallet",
            iconBgClass: "bg-blue-50",
            label: "Asosiy hamyon va to'lovlar",
            statusText: formatTiyinUzs(p.walletBalanceTiyin),
            action: "mobile-topup",
          },
          {
            id: "pod-otp",
            icon: "KeyRound",
            iconBgClass: "bg-amber-50",
            label: "Haydovchiga aytiladigan kod",
            statusText: latestDelivery.podOtpCode,
            action: "mobile-otp-row",
          },
          {
            id: "one-click-qr",
            icon: "QrCode",
            iconBgClass: "bg-emerald-50",
            label: uzDictionary.inventory.oneClickInbound,
            statusText: latestDelivery.isPosInbounded ? "Kirim qilindi ✓" : latestDelivery.waybillQrToken,
            action: "mobile-qr-inbound",
          },
          {
            id: "pos-devices",
            icon: "MonitorSmartphone",
            iconBgClass: "bg-indigo-50",
            label: "Bog'langan kassa apparatlari",
            statusText: `${p.posStoresCount} ta faol`,
            action: "mobile-add-pos",
          },
          {
            id: "telemetry-share",
            icon: "Share2",
            iconBgClass: "bg-teal-50",
            label: "Ta'minotchilarga qoldiqni ko'rsatish",
            statusText: p.telemetrySharingEnabled
              ? `Yoqilgan (${p.telemetryPermissionsCount} ta)`
              : "O'chirilgan",
            action: "mobile-toggle-telemetry",
          },
        ],
      },
      {
        groupTitle: "Manzil, Xavfsizlik va Yordam",
        items: [
          {
            id: "address",
            icon: "MapPin",
            iconBgClass: "bg-sky-50",
            label: "Yetkazib berish manzili",
            statusText: p.deliveryAddress,
            action: "mobile-edit-address",
          },
          {
            id: "security-2fa",
            icon: "Lock",
            iconBgClass: "bg-purple-50",
            label: "Ikki bosqichli himoya va PIN",
            statusText: p.is2faEnabled ? "Yoqilgan" : "O'chirilgan",
            action: "mobile-toggle-2fa",
          },
          {
            id: "support",
            icon: "HelpCircle",
            iconBgClass: "bg-slate-100",
            label: "Qo'llab-quvvatlash xizmati",
            statusText: "24/7 aloqa",
            action: "mobile-support",
          },
        ],
      },
    ];
  }

  tapAddProduct(offer, incrementQty) {
    const add = incrementQty ?? offer.min_order_qty;
    const current = this.cart.get(offer.id)?.quantity ?? 0;
    const nextQty = current + add;
    const { unitPriceTiyin, totalPriceTiyin } = calculateTieredPriceTiyin(
      offer.base_price_tiyin,
      offer.price_tiers,
      nextQty
    );
    this.cart.set(offer.id, {
      offer,
      quantity: nextQty,
      unitPriceTiyin,
      lineTotalTiyin: totalPriceTiyin,
    });
    return totalPriceTiyin;
  }

  updateCartItemQty(offerId, deltaQty) {
    const entry = this.cart.get(offerId);
    if (!entry) return 0;
    const nextQty = entry.quantity + deltaQty;
    if (nextQty <= 0) {
      this.cart.delete(offerId);
      return 0;
    }
    const { unitPriceTiyin, totalPriceTiyin } = calculateTieredPriceTiyin(
      entry.offer.base_price_tiyin,
      entry.offer.price_tiers,
      nextQty
    );
    this.cart.set(offerId, {
      offer: entry.offer,
      quantity: nextQty,
      unitPriceTiyin,
      lineTotalTiyin: totalPriceTiyin,
    });
    return totalPriceTiyin;
  }

  removeCartItem(offerId) {
    return this.cart.delete(offerId);
  }

  clearCart() {
    this.cart.clear();
    return 0;
  }

  setPaymentMethod(method) {
    if (method !== "WALLET" && method !== "NASIYA") {
      throw new Error(`Noma'lum to'lov usuli: ${method}`);
    }
    this.paymentMethod = method;
    return this.paymentMethod;
  }

  filterCatalogProducts({ query = "", category = "Barchasi" } = {}) {
    const q = query.trim().toLowerCase();
    return MOBILE_CATALOG_PRODUCTS.filter((p) => {
      const catMatch = !category || category === "Barchasi" || p.category === category;
      const qMatch = !q || p.name.toLowerCase().includes(q) || p.sellerName.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }

  getCartTotalTiyin() {
    let sum = 0;
    for (const entry of this.cart.values()) {
      sum += entry.lineTotalTiyin;
    }
    return sum;
  }

  checkoutBuyerCart(paymentMethod) {
    const effMethod = paymentMethod || this.paymentMethod || "WALLET";
    const rawTotalTiyin = this.getCartTotalTiyin();
    if (rawTotalTiyin <= 0) {
      throw new Error("Savat bo'sh.");
    }
    const discountBps =
      effMethod === "NASIYA" && this.buyerProfile.telemetrySharingEnabled
        ? this.buyerProfile.discountTierBps
        : 0;
    const paidTiyin = Math.round((rawTotalTiyin * (10000 - discountBps)) / 10000);
    const discountSavedTiyin = rawTotalTiyin - paidTiyin;

    const availableFunds =
      effMethod === "NASIYA"
        ? this.buyerProfile.creditLimitTiyin
        : this.buyerProfile.walletBalanceTiyin + this.buyerProfile.creditLimitTiyin;

    if (availableFunds < paidTiyin) {
      throw new Error("Hamyon yoki nasiya limitida yetarli mablag' yo'q.");
    }

    if (effMethod === "NASIYA") {
      this.buyerProfile.creditLimitTiyin -= paidTiyin;
    } else {
      this.buyerProfile.walletBalanceTiyin -= paidTiyin;
    }
    this.buyerProfile.activeSafePaymentTiyin += paidTiyin;

    const firstEntry = this.cart.values().next().value;
    const newDelivery = {
      subOrderId: crypto.randomUUID(),
      sellerName: firstEntry ? firstEntry.offer.seller_name : "Ta'minotchi",
      status: "CONFIRMED",
      statusLabel: "Tasdiqlandi · Xavfsiz to'lovda band",
      subtotalAmountTiyin: paidTiyin,
      waybillQrToken: `WB-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      podOtpCode: String(crypto.randomInt(100000, 1000000)),
      isPosInbounded: false,
    };
    this.buyerProfile.activeDeliveries.unshift(newDelivery);
    this.cart.clear();
    return {
      ...newDelivery,
      paymentMethod: effMethod,
      rawTotalTiyin,
      discountSavedTiyin,
      paidTiyin,
      remainingWalletTiyin: this.buyerProfile.walletBalanceTiyin,
      remainingCreditTiyin: this.buyerProfile.creditLimitTiyin,
    };
  }

  getDriverPrimaryButtonLabel() {
    if (!this.activeDelivery) return uzDictionary.logistics.pickedUp;
    switch (this.activeDelivery.status) {
      case "ASSIGNED":
        return uzDictionary.logistics.pickedUp;
      case "PICKED_UP":
        return uzDictionary.logistics.inTransit;
      case "IN_TRANSIT":
      case "DELIVERED":
        return uzDictionary.logistics.delivered;
    }
  }

  recordDriverGpsPing(latMicrodeg, lngMicrodeg) {
    if (!Number.isInteger(latMicrodeg) || !Number.isInteger(lngMicrodeg)) {
      throw new Error("GPS koordinatalari butun mikrogradusda (lat * 1e6) bo'lishi shart.");
    }
    if (!this.activeDelivery) {
      throw new Error("Faol yetkazib berish mavjud emas.");
    }
    this.activeDelivery.latMicrodeg = latMicrodeg;
    this.activeDelivery.lngMicrodeg = lngMicrodeg;

    if (!this.isOnline) {
      this.offlineQueue.push({
        id: crypto.randomUUID(),
        type: "GPS_PING",
        payload: {
          shipment_id: this.activeDelivery.shipmentId,
          lat_microdeg: latMicrodeg,
          lng_microdeg: lngMicrodeg,
        },
        createdAtMs: Date.now(),
      });
    }
  }

  advanceDriverStatusOneButton(podInput) {
    if (!this.activeDelivery) {
      throw new Error("Faol yetkazib berish tanlanmagan.");
    }
    if (this.activeDelivery.status === "ASSIGNED") {
      this.activeDelivery.status = "PICKED_UP";
      return this.activeDelivery.status;
    }
    if (this.activeDelivery.status === "PICKED_UP") {
      this.activeDelivery.status = "IN_TRANSIT";
      return this.activeDelivery.status;
    }
    if (this.activeDelivery.status === "IN_TRANSIT") {
      if (!podInput || !/^\d{6}$/.test(podInput.otpCode)) {
        throw new Error("Yukni topshirish uchun mijozning 6 xonali tasdiqlash kodini kiriting.");
      }
      this.activeDelivery.status = "DELIVERED";
      if (!this.isOnline) {
        this.offlineQueue.push({
          id: crypto.randomUUID(),
          type: "CONFIRM_POD",
          payload: {
            shipment_id: this.activeDelivery.shipmentId,
            pod_otp_code: podInput.otpCode,
            pod_photo_url: podInput.photoUrl,
          },
          createdAtMs: Date.now(),
        });
      }
      return this.activeDelivery.status;
    }
    return "DELIVERED";
  }

  flushOfflineQueue() {
    const flushed = [...this.offlineQueue];
    this.offlineQueue = [];
    this.isOnline = true;
    return flushed;
  }
}

export function renderMobileScreenHtml(app) {
  const tabKeys = ["TOVARLAR", "SAVAT", "BUYURTMALAR", "PROFIL"];
  const activeKey = String(app.activeTab).toUpperCase();
  const cartCount = app.cart.size;
  const ordersCount = app.buyerProfile?.activeDeliveries?.length || 0;

  const tabIcons = [
    LUCIDE_ICONS.ShoppingBag,
    LUCIDE_ICONS.ShoppingCart,
    LUCIDE_ICONS.PackageTab,
    LUCIDE_ICONS.User,
  ];
  const tabsHtml = app
    .getBottomTabs()
    .map((t, idx) => {
      const tabKey = tabKeys[idx];
      const isActive =
        app.mode === "DRIVER" ? idx === 3 : activeKey === tabKey;
      let badgeHtml = "";
      if (app.mode !== "DRIVER" && tabKey === "SAVAT") {
        badgeHtml = `<span class="tab-badge tabular-nums" id="mobile-tab-badge-SAVAT">${cartCount}</span>`;
      } else if (app.mode !== "DRIVER" && tabKey === "BUYURTMALAR") {
        badgeHtml = `<span class="tab-badge tabular-nums" id="mobile-tab-badge-BUYURTMALAR">${ordersCount}</span>`;
      }
      const href =
        app.mode === "DRIVER"
          ? "/?app=mobile&role=DRIVER"
          : `/?app=mobile&role=BUYER&tab=${tabKey}`;
      return `<a href="${href}" role="tab" aria-selected="${isActive ? "true" : "false"}" class="bottom-tab ${isActive ? "active" : ""}" data-mobile-tab="${tabKey}" style="min-height:${designTokens.spacing.minTouchTargetMobilePx}px"><span class="bottom-tab-icon-wrap">${tabIcons[idx]}${badgeHtml}</span><span class="bottom-tab-label">${escapeHtml(t)}</span></a>`;
    })
    .join("");

  let bodyHtml = "";
  if (app.mode === "DRIVER" && app.activeDelivery) {
    bodyHtml = `
      <section class="driver-screen" aria-label="Yetkazib berish">
        <div class="mobile-status-bar">
          <span class="status-badge yellow"><i class="dot yellow"></i> Jonli GPS yoqilgan</span>
          <span class="tabular-nums">41.3111° N, 69.2406° E</span>
        </div>
        <div class="driver-map-card">
          <div class="map-route-line"></div>
          <div class="map-pin origin">Ombor</div>
          <div class="map-pin destination">Mijoz (2.4 km)</div>
        </div>
        <div class="driver-customer-card">
          <span class="drawer-eyebrow">Joriy do'kon va manzil</span>
          <h2>${escapeHtml(app.activeDelivery.customerName)}</h2>
          <p>${escapeHtml(app.activeDelivery.address)}</p>
          <div class="driver-quick-actions">
            <button type="button" class="btn-secondary" style="min-height:${designTokens.spacing.minTouchTargetMobilePx}px">
              ${escapeHtml(uzDictionary.logistics.openInMap)}
            </button>
            <a href="tel:${escapeHtml(app.activeDelivery.customerPhone)}" class="btn-secondary btn-call" style="min-height:${designTokens.spacing.minTouchTargetMobilePx}px">
              ${escapeHtml(uzDictionary.logistics.callCustomer)} (${escapeHtml(app.activeDelivery.customerPhone)})
            </a>
          </div>
        </div>
        <div class="driver-pod-box">
          <label for="mobile-otp-input">Mijozdagi 6 xonali tasdiqlash kodi:</label>
          <input id="mobile-otp-input" type="text" maxlength="6" value="482910" class="tabular-nums" />
        </div>
        <div class="thumb-zone-bar" data-thumb-zone="true">
          <button type="button" class="btn-primary-cta driver-main-cta" data-primary-cta="true" data-action="driver-step" style="min-height:${designTokens.spacing.minTouchTargetPosPx}px">
            ${escapeHtml(app.getDriverPrimaryButtonLabel())}
          </button>
        </div>
      </section>
    `;
  } else {
    const p = app.buyerProfile;
    const discountPercent = Math.round(p.discountTierBps / 100);
    const initials = p.fullName
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    const latestOtp = p.activeDeliveries[0]?.podOtpCode || "482910";

    // TAB 1: TOVARLAR (Zamonaviy Glassmorphism Online Market — Hero + Turkumlar + 2 ustunli Glass katalog)
    const categoryPillsHtml = MOBILE_CATALOG_CATEGORIES.map(
      (cat, idx) => `
      <button
        type="button"
        data-rn-component="Pressable"
        data-action="mobile-filter-category"
        data-category="${escapeHtml(cat)}"
        class="rn-filter-pill glass-pill ${idx === 0 ? "active" : ""} active:bg-slate-50"
        style="min-height:40px"
      >${escapeHtml(cat)}</button>`
    ).join("");

    const catalogProductsHtml = MOBILE_CATALOG_PRODUCTS.map(
      (prod) => `
      <article
        class="rn-card glass-card bg-white rounded-2xl border border-slate-100 rn-catalog-item"
        data-product-id="${escapeHtml(prod.id)}"
        data-product-name="${escapeHtml(prod.name.toLowerCase())}"
        data-product-category="${escapeHtml(prod.category)}"
      >
        <div class="glass-product-thumb" style="background:${prod.visualGradient}">
          <span class="glass-discount-tag">${escapeHtml(prod.discountBadge)}</span>
          <span class="glass-product-emoji" aria-hidden="true">${prod.visualSymbol}</span>
        </div>
        <div class="glass-product-body">
          <span class="rn-seller-caption">${escapeHtml(prod.sellerName)}</span>
          <strong class="rn-product-title">${escapeHtml(prod.shortName || prod.name)}</strong>
          <div class="rn-base-price tabular-nums">${escapeHtml(formatTiyinUzs(prod.basePriceTiyin))}</div>
          <div class="rn-tier-badge tabular-nums">${escapeHtml(prod.tierLabel)}</div>
          <button
            type="button"
            data-rn-component="Pressable"
            class="btn-secondary glass-add-btn mobile-plus-btn active:bg-slate-50"
            data-action="mobile-add"
            data-product-id="${escapeHtml(prod.id)}"
            data-name="${escapeHtml(prod.name)}"
            data-base-price="${prod.basePriceTiyin}"
            data-tier-price="${prod.tierPriceTiyin}"
            data-tier-min="${prod.price_tiers[prod.price_tiers.length - 1].min_qty}"
            data-step-qty="${prod.minOrderQty}"
            style="min-height:${designTokens.spacing.minTouchTargetMobilePx}px;min-width:${designTokens.spacing.minTouchTargetMobilePx}px"
          >+ Savatga</button>
        </div>
      </article>`
    ).join("");

    // TAB 2: SAVAT (Savatdagi tovarlar, + / - / o'chirish miqdor boshqaruvi va to'lov usuli)
    const cartEntries = Array.from(app.cart.values());
    const cartLinesHtml =
      cartEntries.length > 0
        ? cartEntries
            .map(
              (entry) => `
          <div class="rn-cart-line" data-cart-offer-id="${escapeHtml(entry.offer.id)}">
            <div class="rn-cart-line-main">
              <strong>${escapeHtml(entry.offer.variant.product_name)} (${escapeHtml(entry.offer.variant.variant_name)})</strong>
              <small class="tabular-nums">${entry.quantity} birlik × ${escapeHtml(formatTiyinUzs(entry.unitPriceTiyin || entry.offer.base_price_tiyin))}</small>
            </div>
            <div class="rn-cart-line-controls">
              <button type="button" class="btn-secondary rn-qty-btn" data-action="mobile-cart-dec" data-product-id="${escapeHtml(entry.offer.id)}" style="min-height:38px;min-width:38px">-</button>
              <span class="rn-qty-value tabular-nums">${entry.quantity}</span>
              <button type="button" class="btn-secondary rn-qty-btn" data-action="mobile-cart-inc" data-product-id="${escapeHtml(entry.offer.id)}" style="min-height:38px;min-width:38px">+</button>
              <button type="button" class="btn-secondary rn-qty-remove" data-action="mobile-cart-remove" data-product-id="${escapeHtml(entry.offer.id)}" style="min-height:38px;min-width:38px" aria-label="O'chirish">×</button>
            </div>
            <strong class="rn-cart-line-sum tabular-nums">${escapeHtml(formatTiyinUzs(entry.lineTotalTiyin))}</strong>
          </div>`
            )
            .join("")
        : `<div class="rn-empty-note">Savatda hozircha tovar yo'q. "Tovarlar" bo'limidan + tugmasini bosing.</div>`;

    // TAB 3: BUYURTMALAR (Yo'ldagi yuklar, 6 xonali haydovchi OTP kodi va 1-tugmada QR kirim)
    const ordersCardsHtml = p.activeDeliveries
      .map(
        (d) => `
      <article class="rn-card bg-white rounded-2xl border border-slate-100 rn-order-card">
        <div class="rn-order-header">
          <strong>${escapeHtml(d.sellerName)}</strong>
          <span class="status-badge ${d.isPosInbounded ? "green" : "yellow"}">
            <i class="dot ${d.isPosInbounded ? "green" : "yellow"}"></i>
            <span class="rn-order-status-text">${escapeHtml(d.statusLabel)}</span>
          </span>
        </div>
        <div class="rn-order-sum tabular-nums">Buyurtma summasi: <strong>${escapeHtml(formatTiyinUzs(d.subtotalAmountTiyin))}</strong></div>
        <div class="rn-order-actions-grid">
          <button
            type="button"
            data-rn-component="Pressable"
            data-action="mobile-otp-row"
            class="rn-code-pill otp active:bg-slate-50"
            style="min-height:${designTokens.spacing.minTouchTargetMobilePx}px"
          >
            <span>Haydovchiga aytiladigan kod</span>
            <strong class="tabular-nums">${escapeHtml(d.podOtpCode)}</strong>
          </button>
          <button
            type="button"
            data-rn-component="Pressable"
            data-action="mobile-qr-inbound"
            class="rn-code-pill qr active:bg-slate-50"
            style="min-height:${designTokens.spacing.minTouchTargetMobilePx}px"
          >
            <span>${escapeHtml(uzDictionary.inventory.oneClickInbound)}</span>
            <strong class="tabular-nums rn-qr-token-text">${escapeHtml(d.isPosInbounded ? "Kirim qilindi ✓" : d.waybillQrToken)}</strong>
          </button>
        </div>
      </article>`
      )
      .join("");

    // TAB 4: PROFIL (Telegram / Payme / Uzum React Native Profile + Dedicated Sub-Screens for every section)
    const activeSec = app.activeProfileSection || null;
    const latestQr = p.activeDeliveries[0]?.waybillQrToken || "WB-ROISON202611";
    const isInbounded = Boolean(p.activeDeliveries[0]?.isPosInbounded);

    const groupedCardsHtml = app
      .getProfileGroupedSections()
      .map(
        (group) => `
        <div class="uzum-group-block">
          <div class="uzum-section-title">${escapeHtml(group.groupTitle)}</div>
          <div class="rn-card rn-grouped-list bg-white rounded-2xl border border-slate-100" role="group" aria-label="${escapeHtml(group.groupTitle)}">
            ${group.items
              .map(
                (item) => `
              <button
                type="button"
                data-rn-component="Pressable"
                data-open-section="${escapeHtml(item.id)}"
                data-row-id="${escapeHtml(item.id)}"
                class="rn-list-row min-h-[52px] active:bg-slate-50"
                style="min-height:52px"
              >
                <span class="rn-row-left">
                  <span class="rn-icon-circle ${escapeHtml(item.iconBgClass)}">${LUCIDE_ICONS[item.icon] || ""}</span>
                  <span class="rn-row-label">${escapeHtml(item.label)}</span>
                </span>
                <span class="rn-row-right">
                  <span class="rn-row-status tabular-nums" id="mobile-row-status-${escapeHtml(item.id)}" ${item.id === "wallet" ? 'data-wallet-display="true"' : ""}>${escapeHtml(item.statusText)}</span>
                  ${LUCIDE_CHEVRON_RIGHT_SVG}
                </span>
              </button>`
              )
              .join("")}
          </div>
        </div>`
      )
      .join("");

    const profileSubScreensHtml = `
      <!-- SUB-SCREEN 1: KORXONA VA DO'KON TANLASH -->
      <div data-profile-subview="store-switcher" class="rn-profile-subview ${activeSec === "store-switcher" ? "active" : ""}">
        <div class="rn-card bg-white rounded-2xl border border-slate-100 rn-subview-card">
          <button type="button" class="btn-secondary rn-back-btn" data-action="mobile-profile-back" style="min-height:44px">← Profilga qaytish</button>
          <h3>Korxona va savdo nuqtasini tanlash</h3>
          <p class="rn-subview-desc">Faol savdo nuqtasi: <strong id="subview-store-active">${escapeHtml(p.storeName)}</strong> (${escapeHtml(p.legalName)} · STIR: ${escapeHtml(p.stirInn)})</p>
          <div class="rn-subview-list">
            <div class="rn-subview-item">
              <strong>Baraka Minimarket #1</strong>
              <small>Toshkent sh., Chilonzor-9, 14-uy</small>
            </div>
            <div class="rn-subview-item">
              <strong>Baraka Minimarket #2 (Yunusobod)</strong>
              <small>Toshkent sh., Yunusobod-11, 8-uy</small>
            </div>
          </div>
          <button type="button" class="btn-secondary" data-action="mobile-switch-store" style="min-height:48px">Savdo nuqtasini almashtirish (#1 ↔ #2)</button>
        </div>
      </div>

      <!-- SUB-SCREEN 2: NASIYA LIMITI VA ULGURJI CHEGIRMA -->
      <div data-profile-subview="nasiya-credit" class="rn-profile-subview ${activeSec === "nasiya-credit" ? "active" : ""}">
        <div class="rn-card bg-white rounded-2xl border border-slate-100 rn-subview-card">
          <button type="button" class="btn-secondary rn-back-btn" data-action="mobile-profile-back" style="min-height:44px">← Profilga qaytish</button>
          <h3>${escapeHtml(uzDictionary.billing.creditLimit)}</h3>
          <div class="rn-subview-stat tabular-nums" id="subview-credit-value">${escapeHtml(formatTiyinUzs(p.creditLimitTiyin))}</div>
          <p class="rn-subview-desc">Kassa aylanmasi va qoldiqni ulashish hisobiga sizga <strong>${discountPercent}% ulgurji chegirma</strong> va foizsiz nasiya taqdim etilgan.</p>
          <button type="button" class="btn-secondary" data-action="mobile-evaluate-credit" style="min-height:48px">Limitni kassa aylanmasidan qayta hisoblash (+500 000 so'm)</button>
        </div>
      </div>

      <!-- SUB-SCREEN 3: ASOSIY HAMYON VA TO'LOVLAR -->
      <div data-profile-subview="wallet" class="rn-profile-subview ${activeSec === "wallet" ? "active" : ""}">
        <div class="rn-card bg-white rounded-2xl border border-slate-100 rn-subview-card">
          <button type="button" class="btn-secondary rn-back-btn" data-action="mobile-profile-back" style="min-height:44px">← Profilga qaytish</button>
          <h3>Asosiy hamyon va to'lovlar</h3>
          <div class="rn-subview-stat tabular-nums" id="subview-wallet-value">${escapeHtml(formatTiyinUzs(p.walletBalanceTiyin))}</div>
          <p class="rn-subview-desc">Xavfsiz to'lovda vaqtincha band: <strong class="tabular-nums">${escapeHtml(formatTiyinUzs(p.activeSafePaymentTiyin))}</strong> (yuk yetkazilgach ta'minotchiga o'tadi).</p>
          <button type="button" class="btn-secondary" data-action="mobile-topup" style="min-height:48px">+ Payme / Click orqali +1 000 000 so'mga to'ldirish</button>
        </div>
      </div>

      <!-- SUB-SCREEN 4: HAYDOVCHIGA AYTILADIGAN 6 XONALI KOD -->
      <div data-profile-subview="pod-otp" class="rn-profile-subview ${activeSec === "pod-otp" ? "active" : ""}">
        <div class="rn-card bg-white rounded-2xl border border-slate-100 rn-subview-card">
          <button type="button" class="btn-secondary rn-back-btn" data-action="mobile-profile-back" style="min-height:44px">← Profilga qaytish</button>
          <h3>Haydovchiga aytiladigan tasdiqlash kodi</h3>
          <div class="rn-subview-stat tabular-nums" id="subview-otp-value">${escapeHtml(latestOtp)}</div>
          <p class="rn-subview-desc">Ushbu 6 xonali maxfiy kodni faqat yuk do'koningiz eshigiga yetib kelganda haydovchiga ayting.</p>
          <button type="button" class="btn-secondary" data-action="mobile-otp-row" style="min-height:48px">Kodni nusxalash (${escapeHtml(latestOtp)})</button>
        </div>
      </div>

      <!-- SUB-SCREEN 5: 1 TUGMADA KIRIM (QR) -->
      <div data-profile-subview="one-click-qr" class="rn-profile-subview ${activeSec === "one-click-qr" ? "active" : ""}">
        <div class="rn-card bg-white rounded-2xl border border-slate-100 rn-subview-card">
          <button type="button" class="btn-secondary rn-back-btn" data-action="mobile-profile-back" style="min-height:44px">← Profilga qaytish</button>
          <h3>${escapeHtml(uzDictionary.inventory.oneClickInbound)}</h3>
          <div class="rn-subview-stat tabular-nums" id="subview-qr-value">${escapeHtml(isInbounded ? "Kirim qilindi ✓" : latestQr)}</div>
          <p class="rn-subview-desc">Yuk xatidagi QR-kodni tasdiqlash orqali barcha tovarlar va 17 xonali soliq kodlari kassangizga avtomatik tushadi.</p>
          <button type="button" class="btn-secondary" data-action="mobile-qr-inbound" style="min-height:48px">Yuk xatini 1 tugmada kassaga kirim qilish</button>
        </div>
      </div>

      <!-- SUB-SCREEN 6: BOG'LANGAN KASSA APPARATLARI -->
      <div data-profile-subview="pos-devices" class="rn-profile-subview ${activeSec === "pos-devices" ? "active" : ""}">
        <div class="rn-card bg-white rounded-2xl border border-slate-100 rn-subview-card">
          <button type="button" class="btn-secondary rn-back-btn" data-action="mobile-profile-back" style="min-height:44px">← Profilga qaytish</button>
          <h3>Bog'langan kassa apparatlari</h3>
          <div class="rn-subview-stat tabular-nums" id="subview-pos-value">${p.posStoresCount} ta faol kassa</div>
          <div class="rn-subview-list">
            <div class="rn-subview-item"><strong>Baraka Kassa #1</strong><small class="tabular-nums">Terminal: TERM-BARAKA-01 · Onlayn</small></div>
            <div class="rn-subview-item"><strong>Baraka Kassa #2</strong><small class="tabular-nums">Terminal: TERM-BARAKA-02 · Onlayn</small></div>
          </div>
          <button type="button" class="btn-secondary" data-action="mobile-add-pos" style="min-height:48px">+ Yangi kassa apparati bog'lash</button>
        </div>
      </div>

      <!-- SUB-SCREEN 7: TA'MINOTCHILARGA QOLDIQNI KO'RSATISH -->
      <div data-profile-subview="telemetry-share" class="rn-profile-subview ${activeSec === "telemetry-share" ? "active" : ""}">
        <div class="rn-card bg-white rounded-2xl border border-slate-100 rn-subview-card">
          <button type="button" class="btn-secondary rn-back-btn" data-action="mobile-profile-back" style="min-height:44px">← Profilga qaytish</button>
          <h3>Ta'minotchilarga qoldiqni ko'rsatish</h3>
          <div class="rn-subview-stat tabular-nums" id="subview-telemetry-value">${p.telemetrySharingEnabled ? `Yoqilgan (${p.telemetryPermissionsCount} ta)` : "O'chirilgan"}</div>
          <p class="rn-subview-desc">Faqat siz ruxsat bergan ta'minotchilar o'z tovarlari qoldig'ini ko'radi va buning evaziga sizga <strong>5% ulgurji chegirma</strong> hamda <strong>5 000 000 so'm nasiya</strong> beradi.</p>
          <button type="button" class="btn-secondary" data-action="mobile-toggle-telemetry" style="min-height:48px">Qoldiq ulashishni yoqish / o'chirish</button>
        </div>
      </div>

      <!-- SUB-SCREEN 8: YETKAZIB BERISH MANZILI -->
      <div data-profile-subview="address" class="rn-profile-subview ${activeSec === "address" ? "active" : ""}">
        <div class="rn-card bg-white rounded-2xl border border-slate-100 rn-subview-card">
          <button type="button" class="btn-secondary rn-back-btn" data-action="mobile-profile-back" style="min-height:44px">← Profilga qaytish</button>
          <h3>Yetkazib berish manzili</h3>
          <div class="rn-subview-stat" id="subview-address-value">${escapeHtml(p.deliveryAddress)}</div>
          <p class="rn-subview-desc">Hudud: <strong>${escapeHtml(p.region)}</strong>. Haydovchilar GPS orqali aynan shu manzilga yuk yetkazadi.</p>
          <button type="button" class="btn-secondary" data-action="mobile-edit-address" style="min-height:48px">Manzilni almashtirish (Chilonzor ↔ Yunusobod)</button>
        </div>
      </div>

      <!-- SUB-SCREEN 9: IKKI BOSQICHLI HIMOYA VA PIN -->
      <div data-profile-subview="security-2fa" class="rn-profile-subview ${activeSec === "security-2fa" ? "active" : ""}">
        <div class="rn-card bg-white rounded-2xl border border-slate-100 rn-subview-card">
          <button type="button" class="btn-secondary rn-back-btn" data-action="mobile-profile-back" style="min-height:44px">← Profilga qaytish</button>
          <h3>Ikki bosqichli himoya va PIN</h3>
          <div class="rn-subview-stat" id="subview-2fa-value">${p.is2faEnabled ? "Yoqilgan" : "O'chirilgan"}</div>
          <p class="rn-subview-desc">To'lov va nasiya amallarini tasdiqlash uchun SMS-kod (<span class="tabular-nums">${escapeHtml(p.phone)}</span>) va 4 xonali PIN-kod himoyasi.</p>
          <button type="button" class="btn-secondary" data-action="mobile-toggle-2fa" style="min-height:48px">2FA himoyani yoqish / o'chirish</button>
        </div>
      </div>

      <!-- SUB-SCREEN 10: QO'LLAB-QUVVATLASH XIZMATI -->
      <div data-profile-subview="support" class="rn-profile-subview ${activeSec === "support" ? "active" : ""}">
        <div class="rn-card bg-white rounded-2xl border border-slate-100 rn-subview-card">
          <button type="button" class="btn-secondary rn-back-btn" data-action="mobile-profile-back" style="min-height:44px">← Profilga qaytish</button>
          <h3>24/7 Qo'llab-quvvatlash xizmati</h3>
          <div class="rn-subview-stat tabular-nums">+998 71 200-00-00</div>
          <p class="rn-subview-desc">Kassa, soliq fiskal QR yoki yetkazib berish bo'yicha savollaringizga 24/7 javob beramiz.</p>
          <button type="button" class="btn-secondary" data-action="mobile-support" style="min-height:48px">Tezkor murojaat yuborish (#SUP-101)</button>
        </div>
      </div>
    `;

    bodyHtml = `
      <div
        data-rn-component="SafeAreaView"
        data-active-tab="${escapeHtml(activeKey)}"
        class="rn-safe-area flex-1 bg-[#F8FAFC]"
        style="background-color:#F8FAFC"
      >
        <div
          data-rn-component="ScrollView"
          class="rn-scroll-view"
          style="padding-bottom:120px"
        >
          <!-- TAB PANEL 1: TOVARLAR (Liquid Glass Online Market) -->
          <div
            data-tab-panel="TOVARLAR"
            data-panel-active="${activeKey === "TOVARLAR" ? "true" : "false"}"
            class="rn-tab-panel ${activeKey === "TOVARLAR" ? "active" : ""}"
          >
            <header class="glass-market-topbar">
              <div class="glass-brand-row">
                <div style="display:flex;align-items:center;gap:10px">
                  ${getDbazarLogoSvg(34)}
                  <div>
                    <span class="glass-eyebrow">DBazar Market · Ulgurji</span>
                    <strong class="glass-store-pill" id="glass-market-store-name">${escapeHtml(p.storeName)}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  data-rn-component="Pressable"
                  data-open-section="wallet"
                  class="glass-wallet-chip tabular-nums active:bg-slate-50"
                  style="min-height:40px"
                >
                  <span>Hamyon:</span>
                  <strong id="glass-topbar-wallet">${escapeHtml(formatTiyinUzs(p.walletBalanceTiyin))}</strong>
                </button>
              </div>
              <input id="mobile-catalog-search" class="glass-search-input" type="search" placeholder="Tovar, brend yoki shtrix-kod qidirish..." />
              <div class="rn-category-filters" role="group" aria-label="Tovar turkumlari">
                ${categoryPillsHtml}
              </div>
            </header>

            <section class="glass-hero-banner" aria-label="Ulgurji chegirma taklifi">
              <div class="glass-hero-content">
                <span class="glass-hero-tag">Zavoddan to'g'ridan-to'g'ri</span>
                <h2>5% Ulgurji Chegirma + Foizsiz Nasiya</h2>
                <p class="tabular-nums">Sizning nasiya limitingiz: <strong>${escapeHtml(formatTiyinUzs(p.creditLimitTiyin))}</strong> · Yetkazib berish bepul</p>
              </div>
            </section>

            <div class="glass-market-grid" id="mobile-catalog-list">
              ${catalogProductsHtml}
            </div>
          </div>

          <!-- TAB PANEL 2: SAVAT -->
          <div
            data-tab-panel="SAVAT"
            data-panel-active="${activeKey === "SAVAT" ? "true" : "false"}"
            class="rn-tab-panel ${activeKey === "SAVAT" ? "active" : ""}"
          >
            <div class="rn-card bg-white rounded-2xl border border-slate-100 rn-panel-header">
              <div class="rn-cart-header-row">
                <strong>Savatdagi ulgurji tovarlar</strong>
                <button type="button" class="btn-secondary rn-clear-btn" data-action="mobile-cart-clear" style="min-height:${designTokens.spacing.minTouchTargetMobilePx}px">Tozalash</button>
              </div>
              <div id="mobile-cart-items-list" class="rn-cart-items-list">
                ${cartLinesHtml}
              </div>
            </div>

            <div class="rn-card bg-white rounded-2xl border border-slate-100 rn-panel-header">
              <strong>To'lov manbasini tanlang</strong>
              <div class="rn-pay-methods-grid">
                <button type="button" class="btn-secondary rn-pay-method active" data-action="mobile-pay-method" data-method="WALLET" style="min-height:${designTokens.spacing.minTouchTargetMobilePx}px">
                  Asosiy hamyon (${escapeHtml(formatTiyinUzs(p.walletBalanceTiyin))})
                </button>
                <button type="button" class="btn-secondary rn-pay-method" data-action="mobile-pay-method" data-method="NASIYA" style="min-height:${designTokens.spacing.minTouchTargetMobilePx}px">
                  Nasiya limiti (${discountPercent}% chegirma)
                </button>
              </div>
            </div>
          </div>

          <!-- TAB PANEL 3: BUYURTMALAR -->
          <div
            data-tab-panel="BUYURTMALAR"
            data-panel-active="${activeKey === "BUYURTMALAR" ? "true" : "false"}"
            class="rn-tab-panel ${activeKey === "BUYURTMALAR" ? "active" : ""}"
          >
            <div class="rn-card bg-white rounded-2xl border border-slate-100 rn-panel-header">
              <strong>Faol buyurtmalar va Qabul kodlari</strong>
              <small>Haydovchi yetib kelganda 6 xonali kodni ayting yoki QR orqali 1 tugmada kassaga kirim qiling</small>
            </div>
            <div id="mobile-deliveries-list" class="rn-orders-list">
              ${ordersCardsHtml}
            </div>
          </div>

          <!-- TAB PANEL 4: PROFIL -->
          <div
            data-tab-panel="PROFIL"
            data-panel-active="${activeKey === "PROFIL" ? "true" : "false"}"
            class="rn-tab-panel ${activeKey === "PROFIL" ? "active" : ""}"
          >
            ${profileSubScreensHtml}

            <div id="mobile-profile-overview" class="rn-profile-overview uzum-profile-overview ${activeSec ? "hidden" : ""}">
              <!-- 1. Uzum Market Kabinet Header: Violet Avatar, Full Name, Phone, Verified Badge & Store Switcher -->
              <section class="rn-card uzum-card bg-white rounded-2xl border border-slate-100" aria-label="Foydalanuvchi va korxona">
                <div class="rn-user-header">
                  <div class="rn-avatar uzum-avatar" id="mobile-profile-avatar" aria-hidden="true">${escapeHtml(initials)}</div>
                  <div class="rn-user-meta">
                    <strong class="rn-user-name" id="mobile-profile-fullname">${escapeHtml(p.fullName)}</strong>
                    <span class="rn-user-phone rn-inline-icon tabular-nums" id="mobile-profile-phone">${LUCIDE_ICONS.Phone}<span>${escapeHtml(p.phone)}</span></span>
                  </div>
                  <div class="rn-user-badges">
                    <span class="status-badge green rn-verified-badge">
                      ${LUCIDE_ICONS.ShieldCheck}
                      <span>Tasdiqlangan</span>
                    </span>
                    <button
                      type="button"
                      data-rn-component="Pressable"
                      data-action="mobile-edit-user"
                      class="rn-edit-user-btn uzum-edit-btn rn-inline-icon active:bg-slate-50"
                      style="min-height:36px"
                    >${LUCIDE_ICONS.Pencil}<span>Tahrirlash</span></button>
                  </div>
                </div>

                <button
                  type="button"
                  data-rn-component="Pressable"
                  data-open-section="store-switcher"
                  class="rn-store-switcher min-h-[52px] active:bg-slate-50"
                  style="min-height:52px"
                >
                  <span class="rn-row-left">
                    <span class="rn-icon-circle uzum-icon-soft">${LUCIDE_ICONS.Building2}</span>
                    <span class="rn-store-texts">
                      <strong id="mobile-profile-store-title">${escapeHtml(p.storeName)}</strong>
                      <small class="tabular-nums">${escapeHtml(p.legalName)} · STIR: ${escapeHtml(p.stirInn)}</small>
                    </span>
                  </span>
                  <span class="rn-row-right">
                    <span class="rn-switch-link uzum-link">Almashtirish</span>
                    ${LUCIDE_CHEVRON_RIGHT_SVG}
                  </span>
                </button>
              </section>

              <!-- 2. Uzum Market Signature Violet Nasiya Banner Card (#7000FF) -->
              <button
                type="button"
                data-rn-component="Pressable"
                data-open-section="nasiya-credit"
                class="uzum-nasiya-card"
                aria-label="DBazar Nasiya limiti"
              >
                <div class="uzum-nasiya-top">
                  <span class="uzum-nasiya-pill rn-inline-icon">${LUCIDE_ICONS.Sparkles}<span>DBazar Nasiya</span></span>
                  <span class="uzum-discount-chip tabular-nums" id="mobile-credit-discount">${discountPercent}% ulgurji chegirma</span>
                </div>
                <span class="uzum-nasiya-label">${escapeHtml(uzDictionary.billing.creditLimit)}</span>
                <div class="uzum-nasiya-bottom">
                  <strong class="uzum-nasiya-amount tabular-nums" id="mobile-credit-limit">${escapeHtml(formatTiyinUzs(p.creditLimitTiyin))}</strong>
                  <span class="uzum-nasiya-cta rn-inline-icon"><span>Limitni oshirish</span>${LUCIDE_CHEVRON_RIGHT_SVG}</span>
                </div>
              </button>

              <!-- 3. Uzum Market 2-Column Quick Action Tiles: "Faol buyurtmalar" & "Asosiy hamyon" -->
              <section class="rn-compact-grid uzum-quick-grid" aria-label="Tezkor bo'limlar">
                <button
                  type="button"
                  data-rn-component="Pressable"
                  data-action="mobile-active-orders"
                  class="rn-card uzum-card rn-compact-card bg-white rounded-2xl border border-slate-100 active:bg-slate-50"
                >
                  <span class="rn-icon-circle bg-amber-50">${LUCIDE_ICONS.Package}</span>
                  <span class="rn-compact-label">Faol buyurtmalar</span>
                  <strong class="rn-compact-value tabular-nums" id="mobile-orders-count">${p.activeDeliveries.length} ta yo'lda</strong>
                  <small class="rn-compact-sub uzum-text tabular-nums" id="mobile-orders-otp">Kod: ${escapeHtml(latestOtp)}</small>
                </button>

                <button
                  type="button"
                  data-rn-component="Pressable"
                  data-open-section="wallet"
                  class="rn-card uzum-card rn-compact-card bg-white rounded-2xl border border-slate-100 active:bg-slate-50"
                >
                  <span class="rn-icon-circle uzum-icon-soft">${LUCIDE_ICONS.Wallet}</span>
                  <span class="rn-compact-label">Asosiy hamyon</span>
                  <strong class="rn-compact-value tabular-nums" id="uzum-quick-wallet">${escapeHtml(formatTiyinUzs(p.walletBalanceTiyin))}</strong>
                  <small class="rn-compact-sub green">+ To'ldirish ›</small>
                </button>
              </section>

              <!-- 4. Uzum Market Grouped Menu Sections (>=52px, lucide-react-native icon, ChevronRight, status) -->
              ${groupedCardsHtml}

              <!-- 5. Eng pastda: "Hisobdan chiqish" tugmasi va "DBazar v1.0.0" yozuvi -->
              <div class="rn-card uzum-card bg-white rounded-2xl border border-slate-100">
                <button
                  type="button"
                  data-rn-component="Pressable"
                  data-action="mobile-logout"
                  class="rn-logout-btn min-h-[52px] active:bg-slate-50"
                  style="min-height:52px"
                >
                  ${LUCIDE_ICONS.LogOut}
                  <span id="mobile-logout-label">Hisobdan chiqish</span>
                </button>
              </div>

              <div class="rn-version-brand">
                ${getDbazarLogoSvg(22)}
                <p class="rn-version-label tabular-nums">${escapeHtml(MOBILE_APP_VERSION)}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Faqat "Savat" bo'limida ko'rinadigan Bosh barmoq zonasi (Thumb Zone) va Yagona Primary CTA -->
        <section
          data-only-tab="SAVAT"
          data-thumb-zone="true"
          class="rn-pinned-checkout thumb-zone-bar mobile-checkout-bar ${activeKey === "SAVAT" ? "active" : ""}"
        >
          <div>
            <span class="rn-compact-label">Jami savatda:</span>
            <div class="cart-summary tabular-nums" id="mobile-cart-total">${escapeHtml(formatTiyinUzs(app.getCartTotalTiyin()))}</div>
          </div>
          <button
            type="button"
            class="btn-primary-cta"
            data-primary-cta="true"
            data-action="mobile-safe-pay"
            style="min-height:${designTokens.spacing.minTouchTargetMobilePx}px"
          >
            ${escapeHtml(uzDictionary.billing.safePayment)}
          </button>
        </section>
      </div>
    `;
  }

  const html = `
    <div class="mobile-shell" style="background-color:#F8FAFC">
      <div class="mobile-splash-loader" id="mobile-splash-loader" role="status" aria-live="polite" aria-label="Ilova yuklanmoqda">
        <div class="mobile-splash-inner">
          <div class="mobile-splash-logo-ring">
            ${getDbazarLogoSvg(84)}
          </div>
          <strong class="mobile-splash-title">DBazar</strong>
          <span class="mobile-splash-subtitle">Ulgurji Savdo va Cloud POS</span>
          <div class="mobile-splash-bar" aria-hidden="true">
            <div class="mobile-splash-bar-fill"></div>
          </div>
          <span class="mobile-splash-status">Ilova yuklanmoqda...</span>
        </div>
        <span class="mobile-splash-version tabular-nums">${escapeHtml(MOBILE_APP_VERSION)}</span>
      </div>
      <div class="mobile-notch"></div>
      <main>${bodyHtml}</main>
      <nav class="bottom-tab-bar" aria-label="Pastki menyu">${tabsHtml}</nav>
    </div>
  `;

  assertZeroJargonInText(html.replace(/<[^>]+>/g, " "));
  return html;
}
