import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  MOBILE_APP_VERSION,
  MobileAppController,
  renderMobileScreenHtml,
} from "../src/index.js";
import { SAMPLE_OFFER } from "../../../packages/shared-utils/src/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test("Mobile App: All Mobile Buyer Profile capabilities (Telegram/Payme/Uzum React Native + Backend parity) & Driver POD flow", () => {
  const buyerApp = new MobileAppController("BUYER_OR_AGENT");
  assert.equal(buyerApp.getBottomTabs().length, 4);

  // Verify all 4 bottom tabs ("Tovarlar", "Savat", "Buyurtmalar", "Profil") activate their respective screen panels
  for (const [tabName, expectedKey] of [
    ["Tovarlar", "TOVARLAR"],
    ["Savat", "SAVAT"],
    ["Buyurtmalar", "BUYURTMALAR"],
    ["Profil", "PROFIL"],
  ]) {
    assert.equal(buyerApp.setActiveTab(tabName), tabName);
    const tabHtml = renderMobileScreenHtml(buyerApp);
    assert.match(tabHtml, new RegExp(`data-active-tab="${expectedKey}"`));
    assert.match(
      tabHtml,
      new RegExp(`data-tab-panel="${expectedKey}"[\\s\\S]*?data-panel-active="true"`)
    );
    // "Jami savatda" checkout bar is active ONLY on SAVAT tab
    if (expectedKey === "SAVAT") {
      assert.match(tabHtml, /data-only-tab="SAVAT"[\s\S]*?mobile-checkout-bar active"/);
    } else {
      assert.doesNotMatch(tabHtml, /data-only-tab="SAVAT"[\s\S]*?mobile-checkout-bar active"/);
    }
  }

  // Verify all 10 Profile sub-screens ("store-switcher", "nasiya-credit", "wallet", "pod-otp", "one-click-qr", "pos-devices", "telemetry-share", "address", "security-2fa", "support") navigate & close cleanly
  for (const sectionId of [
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
  ]) {
    assert.equal(buyerApp.openProfileSection(sectionId), sectionId);
    const secHtml = renderMobileScreenHtml(buyerApp);
    assert.match(secHtml, new RegExp(`data-profile-subview="${sectionId}" class="rn-profile-subview active"`));
    assert.match(secHtml, /data-google-icon="arrow_back"[\s\S]*?Profilga qaytish/);
  }
  assert.equal(buyerApp.closeProfileSection(), null);
  for (const tabFile of ["_layout.tsx", "index.tsx", "cart.tsx", "orders.tsx", "profile.tsx"]) {
    const filePath = path.join(__dirname, "../app/(tabs)", tabFile);
    assert.equal(fs.existsSync(filePath), true, `app/(tabs)/${tabFile} must exist`);
  }
  const tsxPath = path.join(__dirname, "../app/(tabs)/profile.tsx");
  const tsxContent = fs.readFileSync(tsxPath, "utf-8");
  assert.match(tsxContent, /SafeAreaView/);
  assert.match(tsxContent, /ScrollView/);
  assert.match(tsxContent, /bg-\[#F8FAFC\]/);
  assert.match(tsxContent, /bg-white rounded-2xl border border-slate-100/);
  assert.match(tsxContent, /ChevronRight/);
  assert.match(tsxContent, /lucide-react-native/);
  assert.match(tsxContent, /min-h-\[52px\]/);
  assert.match(tsxContent, /active:bg-slate-50/);
  assert.match(tsxContent, /useWindowDimensions/);
  assert.match(tsxContent, /flexGrow:\s*1/);
  assert.match(tsxContent, /paddingBottom:\s*120/);
  assert.match(tsxContent, /Hisobdan chiqish/);
  assert.match(tsxContent, /DBazar v1\.0\.0/);

  // 1. Store Switcher & Profile Update
  const switched = buyerApp.switchBuyerStore("store-2");
  assert.equal(switched.storeName, "Baraka Minimarket #2 (Yunusobod)");

  const updatedProfile = buyerApp.updateBuyerProfile({
    fullName: "Azizbek Karimov",
    phone: "+998904440044",
    storeName: "Baraka Minimarket Markaziy",
    region: "Toshkent shahri",
    deliveryAddress: "Toshkent sh., Chilonzor-9, 14-uy",
    is2faEnabled: true,
  });
  assert.equal(updatedProfile.fullName, "Azizbek Karimov");
  assert.equal(updatedProfile.storeName, "Baraka Minimarket Markaziy");
  assert.equal(updatedProfile.stirInn, "304444444");
  assert.equal(updatedProfile.is2faEnabled, true);

  // 2. Wallet Top-Up & History
  const newBalance = buyerApp.topupBuyerWallet(150_000_000, "CLICK");
  assert.equal(newBalance, 600_000_000);
  assert.equal(buyerApp.buyerProfile.walletHistory.length, 2);

  // 3. Add POS Terminal, Toggle Telemetry Sharing, Evaluate Credit Limit, Toggle 2FA, Support Ticket
  const addedPos = buyerApp.addBuyerPosStore({
    name: "Baraka Kassa #3",
    terminalId: "TERM-BARAKA-03",
    address: "Toshkent sh., Chilonzor-9, 14-uy",
  });
  assert.equal(addedPos.terminalId, "TERM-BARAKA-03");
  assert.equal(buyerApp.buyerProfile.posStoresCount, 3);

  const telemetryOff = buyerApp.toggleTelemetrySharing(false);
  assert.equal(telemetryOff.telemetrySharingEnabled, false);
  assert.equal(telemetryOff.creditLimitTiyin, 0);
  assert.equal(telemetryOff.discountTierBps, 0);

  const telemetryOn = buyerApp.toggleTelemetrySharing(true);
  assert.equal(telemetryOn.telemetrySharingEnabled, true);
  assert.equal(telemetryOn.creditLimitTiyin, 500_000_000);
  assert.equal(telemetryOn.discountTierBps, 500);

  assert.equal(buyerApp.toggleBuyer2fa(false), false);
  assert.equal(buyerApp.toggleBuyer2fa(true), true);

  const supportTicket = buyerApp.requestSupportTicket("Fiskal QR modul bo'yicha savol");
  assert.equal(supportTicket.ticketId, "SUP-101");
  assert.equal(supportTicket.status, "OPEN");

  // 4. Add to Cart, Update Qty (+ / - / remove), Category Filter & Render Profile Screen HTML
  assert.equal(buyerApp.filterCatalogProducts({ category: "Yog'-moy" }).length, 1);
  assert.equal(buyerApp.filterCatalogProducts({ query: "Shakar" }).length, 1);

  buyerApp.tapAddProduct(SAMPLE_OFFER, 25); // 25 < 50 -> 18,000 so'm/unit = 45,000,000 tiyin
  assert.equal(buyerApp.getCartTotalTiyin(), 45_000_000);
  buyerApp.updateCartItemQty(SAMPLE_OFFER.id, 35); // 60 >= 50 -> 16,500 so'm/unit = 99,000,000 tiyin
  assert.equal(buyerApp.getCartTotalTiyin(), 99_000_000);
  buyerApp.updateCartItemQty(SAMPLE_OFFER.id, -10); // 50 >= 50 -> 16,500 so'm/unit = 82,500,000 tiyin
  assert.equal(buyerApp.getCartTotalTiyin(), 82_500_000);

  const buyerHtml = renderMobileScreenHtml(buyerApp);
  assert.match(buyerHtml, /#F8FAFC/);
  assert.match(buyerHtml, /bg-white rounded-2xl border border-slate-100/);
  assert.match(buyerHtml, /data-rn-component="SafeAreaView"/);
  assert.match(buyerHtml, /data-rn-component="ScrollView"/);
  assert.match(buyerHtml, /Azizbek Karimov/);
  assert.match(buyerHtml, /\+998904440044/);
  assert.match(buyerHtml, /Tasdiqlangan/);
  assert.match(buyerHtml, /Tahrirlash/);
  assert.match(buyerHtml, /Baraka Minimarket Markaziy/);
  assert.match(buyerHtml, /STIR: 304444444/);
  assert.match(buyerHtml, /Nasiya limiti/);
  assert.match(buyerHtml, /5 000 000 so'm/);
  assert.match(buyerHtml, /Faol buyurtmalar/);
  assert.match(buyerHtml, /1 ta yo'lda/);
  assert.match(buyerHtml, /min-height:52px/);
  assert.match(buyerHtml, /data-google-icon="chevron_right"/);
  assert.match(buyerHtml, /6 000 000 so'm/);
  assert.match(buyerHtml, /3 ta faol/);
  assert.match(buyerHtml, /482910/);
  assert.match(buyerHtml, /active:bg-slate-50/);
  assert.match(buyerHtml, /padding-bottom:120px/);
  assert.match(buyerHtml, /Hisobdan chiqish/);
  assert.match(buyerHtml, new RegExp(MOBILE_APP_VERSION));
  assert.match(buyerHtml, /Xavfsiz to'lov/);
  assert.match(buyerHtml, /825 000 so'm/);
  const layoutContent = fs.readFileSync(path.join(__dirname, "../app/(tabs)/_layout.tsx"), "utf-8");
  assert.match(layoutContent, /3000/);
  assert.match(layoutContent, /initialRouteName="profile"/);
  assert.match(buyerHtml, /mobile-splash-loader/);
  assert.match(buyerHtml, /Ilova yuklanmoqda\.\.\./);
  assert.match(buyerHtml, /data-brand-logo="dbazar"/);
  assert.match(buyerHtml, /data-google-icon="storefront"/);
  assert.match(buyerHtml, /data-google-icon="shopping_cart"/);
  assert.match(buyerHtml, /data-google-icon="person"/);
  assert.match(buyerHtml, /data-google-icon="auto_awesome"/);
  assert.match(buyerHtml, /data-google-icon="edit"/);
  assert.match(buyerHtml, /data-google-icon="call"/);
  assert.match(buyerHtml, /uzum-nasiya-card/);
  assert.match(buyerHtml, /DBazar Nasiya/);
  assert.match(buyerHtml, /glass-hero-banner/);
  assert.match(buyerHtml, /glass-market-grid/);
  assert.match(buyerHtml, /5% Ulgurji Chegirma/);
  assert.match(buyerHtml, /mobile-tab-badge-SAVAT/);
  assert.match(buyerHtml, /mobile-tab-badge-BUYURTMALAR/);

  // 5. 1-Click QR Waybill Auto-Inbound & Credit Limit Bonus Evaluation
  const inbounded = buyerApp.triggerOneClickInboundByQr("WB-ROISON202611");
  assert.equal(inbounded.isPosInbounded, true);
  assert.equal(inbounded.status, "DELIVERED");
  const evalCredit = buyerApp.evaluateBuyerCreditLimit();
  assert.equal(evalCredit.creditLimitTiyin, 550_000_000);

  // 6. Checkout buyer cart via Wallet safe payment AND Nasiya (5% discount)
  const checkoutRes = buyerApp.checkoutBuyerCart("WALLET");
  assert.equal(checkoutRes.paidTiyin, 82_500_000);
  assert.equal(checkoutRes.remainingWalletTiyin, 517_500_000);
  assert.equal(buyerApp.buyerProfile.activeDeliveries.length, 2);
  assert.equal(buyerApp.getCartTotalTiyin(), 0);

  buyerApp.tapAddProduct(SAMPLE_OFFER, 50); // 82,500,000 tiyin
  buyerApp.setPaymentMethod("NASIYA");
  const nasiyaCheckout = buyerApp.checkoutBuyerCart();
  assert.equal(nasiyaCheckout.paymentMethod, "NASIYA");
  assert.equal(nasiyaCheckout.rawTotalTiyin, 82_500_000);
  assert.equal(nasiyaCheckout.discountSavedTiyin, 4_125_000);
  assert.equal(nasiyaCheckout.paidTiyin, 78_375_000);
  assert.equal(nasiyaCheckout.remainingCreditTiyin, 550_000_000 - 78_375_000);

  // 7. Logout & Re-login check
  const logoutRes = buyerApp.logoutBuyer();
  assert.equal(logoutRes.loggedOut, true);
  assert.equal(buyerApp.isAuthenticated, false);
  const loginRes = buyerApp.loginBuyer({ fullName: "Azizbek Karimov", phone: "+998904440044" });
  assert.equal(loginRes.isAuthenticated, true);

  // 8. Driver 1-Button GPS + OTP POD flow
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

  assert.equal(driverApp.getDriverPrimaryButtonLabel(), "Ombordan oldim");
  assert.equal(driverApp.advanceDriverStatusOneButton(), "PICKED_UP");
  assert.equal(driverApp.getDriverPrimaryButtonLabel(), "Yo'lga chiqdim");
  assert.equal(driverApp.advanceDriverStatusOneButton(), "IN_TRANSIT");
  assert.equal(driverApp.getDriverPrimaryButtonLabel(), "Topshirdim");

  driverApp.isOnline = false;
  driverApp.recordDriverGpsPing(41315000, 69245000);

  assert.throws(
    () => driverApp.advanceDriverStatusOneButton({ otpCode: "12", photoUrl: "" }),
    /6 xonali/
  );
  assert.equal(
    driverApp.advanceDriverStatusOneButton({
      otpCode: "482910",
      photoUrl: "https://minio.dbazar.uz/pod/mobile-pod.jpg",
    }),
    "DELIVERED"
  );

  assert.equal(driverApp.offlineQueue.length, 2);
  const flushed = driverApp.flushOfflineQueue();
  assert.equal(flushed.length, 2);
  assert.equal(driverApp.offlineQueue.length, 0);
});
