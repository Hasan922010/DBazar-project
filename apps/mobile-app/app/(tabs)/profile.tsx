/**
 * DBazar Mobile Buyer Profile Screen (`apps/mobile-app/app/(tabs)/profile.tsx`)
 * Modeled from scratch after the Uzum Market mobile app ("Kabinet / Profil") design:
 * - Crisp off-white canvas (`#F8FAFC`), pure white rounded cards (`bg-white rounded-2xl border border-slate-100`)
 * - Signature Uzum Violet (`#7000FF`) Avatar, active pills, and full-width "DBazar Nasiya" card with yellow discount chip
 * - 2 side-by-side quick tiles ("Faol buyurtmalar" & "Asosiy hamyon")
 * - Clean Uzum-style Grouped Menu Sections ("Buyurtmalar va Qabul", "Do'kon va Kassa", "Sozlamalar va Yordam")
 *   with >= 52px rows (`min-h-[52px]`), soft circular `lucide-react-native` icons, status text, and `ChevronRight`
 * - Bottom "Hisobdan chiqish" card and "DBazar v1.0.0" footer with `paddingBottom: 120` clearance
 */
import React, { useState } from "react";
import { Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Building2,
  ChevronRight,
  HelpCircle,
  KeyRound,
  Lock,
  LogOut,
  MapPin,
  MonitorSmartphone,
  Package,
  QrCode,
  Share2,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react-native";

export interface MobileBuyerProfileProps {
  fullName?: string;
  phone?: string;
  kybVerified?: boolean;
  storeName?: string;
  legalName?: string;
  stirInn?: string;
  deliveryAddress?: string;
  walletBalanceTiyin?: number;
  creditLimitTiyin?: number;
  discountPercent?: number;
  activeOrdersCount?: number;
  latestOtpCode?: string;
  latestWaybillQr?: string;
  posStoresCount?: number;
  telemetryPermissionsCount?: number;
  is2faEnabled?: boolean;
  onSelectStore?: (nextStore: string) => void;
  onTopupWallet?: (newBalanceTiyin: number) => void;
  onOneClickInbound?: (waybillQr: string) => void;
  onAddPosDevice?: (newCount: number) => void;
  onToggleTelemetry?: (enabled: boolean) => void;
  onToggle2fa?: (enabled: boolean) => void;
  onLogout?: () => void;
}

function formatSomFromTiyin(tiyin: number): string {
  const som = Math.round(tiyin / 100);
  return som.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm";
}

export default function BuyerProfileScreen({
  fullName = "Azizbek Karimov",
  phone = "+998 90 444 00 44",
  kybVerified = true,
  storeName = "Baraka Minimarket #1",
  legalName = "Baraka Savdo YaTT",
  stirInn = "304444444",
  deliveryAddress = "Toshkent sh., Chilonzor-9, 14-uy",
  walletBalanceTiyin = 450_000_000,
  creditLimitTiyin = 500_000_000,
  discountPercent = 5,
  activeOrdersCount = 1,
  latestOtpCode = "482910",
  latestWaybillQr = "WB-ROISON202611",
  posStoresCount = 2,
  telemetryPermissionsCount = 2,
  is2faEnabled = true,
  onSelectStore,
  onTopupWallet,
  onOneClickInbound,
  onAddPosDevice,
  onToggleTelemetry,
  onToggle2fa,
  onLogout,
}: MobileBuyerProfileProps) {
  const { width: screenWidth } = useWindowDimensions();
  const isCompactPhone = screenWidth < 360;

  const [selectedStoreName, setSelectedStoreName] = useState(storeName);
  const [userFullName, setUserFullName] = useState(fullName);
  const [userPhone, setUserPhone] = useState(phone);
  const [currentAddress, setCurrentAddress] = useState(deliveryAddress);
  const [walletTiyin, setWalletTiyin] = useState(walletBalanceTiyin);
  const [creditTiyin, setCreditTiyin] = useState(creditLimitTiyin);
  const [discountPct, setDiscountPct] = useState(discountPercent);
  const [isQrInbounded, setIsQrInbounded] = useState(false);
  const [posCount, setPosCount] = useState(posStoresCount);
  const [telemetryEnabled, setTelemetryEnabled] = useState(telemetryPermissionsCount > 0);
  const [twoFaActive, setTwoFaActive] = useState(is2faEnabled);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const initials = userFullName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleEditUser = () => {
    const nextName =
      userFullName === "Azizbek Karimov" ? "Azizbek Karimov (Rahbar)" : "Azizbek Karimov";
    const nextPhone =
      userPhone === "+998 90 444 00 44" ? "+998 90 777 44 00" : "+998 90 444 00 44";
    setUserFullName(nextName);
    setUserPhone(nextPhone);
    setStatusBanner(`Shaxsiy ma'lumotlar yangilandi: ${nextName}`);
  };

  const handleStoreCycle = () => {
    const isFirst = selectedStoreName.includes("#1");
    const nextStore = isFirst ? "Baraka Minimarket #2 (Yunusobod)" : "Baraka Minimarket #1";
    const nextAddr = isFirst
      ? "Toshkent sh., Yunusobod-11, 8-uy"
      : "Toshkent sh., Chilonzor-9, 14-uy";
    setSelectedStoreName(nextStore);
    setCurrentAddress(nextAddr);
    setStatusBanner(`Faol savdo nuqtasi: ${nextStore}`);
    if (onSelectStore) onSelectStore(nextStore);
  };

  const handleTopup = () => {
    const next = walletTiyin + 100_000_000;
    setWalletTiyin(next);
    setStatusBanner("Asosiy hamyon +1 000 000 so'mga to'ldirildi");
    if (onTopupWallet) onTopupWallet(next);
  };

  const handleRefreshCredit = () => {
    const evaluated = telemetryEnabled ? creditTiyin + 50_000_000 : 0;
    setCreditTiyin(evaluated);
    setDiscountPct(telemetryEnabled ? 5 : 0);
    setStatusBanner(
      telemetryEnabled
        ? `DBazar Nasiya limiti oshirildi: ${formatSomFromTiyin(evaluated)}`
        : "Nasiya uchun qoldiqni ulashishni yoqing"
    );
  };

  const handleOneClickInbound = () => {
    setIsQrInbounded(true);
    setStatusBanner(`Yuk xati (${latestWaybillQr}) 1 tugmada kassaga kirim qilindi!`);
    if (onOneClickInbound) onOneClickInbound(latestWaybillQr);
  };

  const handleAddPos = () => {
    const nextCount = posCount + 1;
    setPosCount(nextCount);
    setStatusBanner(`Yangi kassa apparati bog'landi (${nextCount} ta faol)`);
    if (onAddPosDevice) onAddPosDevice(nextCount);
  };

  const handleToggleTelemetry = () => {
    const nextState = !telemetryEnabled;
    setTelemetryEnabled(nextState);
    setCreditTiyin(nextState ? 500_000_000 : 0);
    setDiscountPct(nextState ? 5 : 0);
    setStatusBanner(
      nextState ? "Qoldiqni ulashish yoqildi (5% chegirma)" : "Qoldiqni ulashish o'chirildi"
    );
    if (onToggleTelemetry) onToggleTelemetry(nextState);
  };

  const handleToggle2fa = () => {
    const nextState = !twoFaActive;
    setTwoFaActive(nextState);
    setStatusBanner(nextState ? "Ikki bosqichli himoya yoqildi" : "Ikki bosqichli himoya o'chirildi");
    if (onToggle2fa) onToggle2fa(nextState);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F8FAFC]" style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <ScrollView
        className="flex-1 px-4 pt-3"
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 120,
          width: "100%",
          maxWidth: 560,
          alignSelf: "center",
        }}
        showsVerticalScrollIndicator={false}
      >
        {statusBanner && (
          <View className="bg-purple-50 border border-purple-200 rounded-2xl px-4 py-2.5 mb-3">
            <Text className="text-[#7000FF] text-xs font-bold">{statusBanner}</Text>
          </View>
        )}

        {/* 1. Uzum Market Top Kabinet Card: Purple Avatar + Name + Phone + Verified + Store Switcher */}
        <View className="bg-white rounded-2xl border border-slate-100 p-4 mb-3">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3.5 flex-1">
              <View className="w-14 h-14 rounded-full bg-[#F3E8FF] border border-[#E9D5FF] items-center justify-center">
                <Text className="text-[#7000FF] text-lg font-extrabold">{initials}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-slate-900 text-base font-extrabold" numberOfLines={1}>
                  {userFullName}
                </Text>
                <Text
                  className="text-slate-500 text-xs font-medium mt-0.5 tabular-nums"
                  style={{ fontVariant: ["tabular-nums"] }}
                >
                  {userPhone}
                </Text>
              </View>
            </View>

            <View className="items-end gap-1">
              {kybVerified && (
                <View className="bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-1 flex-row items-center gap-1">
                  <ShieldCheck size={14} color="#16A34A" />
                  <Text className="text-emerald-700 text-xs font-bold">Tasdiqlangan</Text>
                </View>
              )}
              <Pressable
                onPress={handleEditUser}
                className="px-2.5 py-1 rounded-lg bg-[#F3E8FF] active:bg-slate-50"
              >
                <Text className="text-[#7000FF] text-xs font-bold">Tahrirlash</Text>
              </Pressable>
            </View>
          </View>

          <Pressable
            onPress={handleStoreCycle}
            className="mt-3.5 pt-3 border-t border-slate-100 min-h-[52px] rounded-xl px-2 flex-row items-center justify-between active:bg-slate-50"
          >
            <View className="flex-row items-center gap-3 flex-1">
              <View className="w-10 h-10 rounded-full bg-[#F3E8FF] items-center justify-center">
                <Building2 size={18} color="#7000FF" />
              </View>
              <View className="flex-1">
                <Text className="text-slate-900 text-sm font-bold" numberOfLines={1}>
                  {selectedStoreName}
                </Text>
                <Text
                  className="text-slate-500 text-xs tabular-nums"
                  style={{ fontVariant: ["tabular-nums"] }}
                  numberOfLines={1}
                >
                  {legalName} · STIR: {stirInn}
                </Text>
              </View>
            </View>
            <View className="flex-row items-center gap-1">
              <Text className="text-xs font-bold text-[#7000FF]">Almashtirish</Text>
              <ChevronRight size={18} color="#94A3B8" />
            </View>
          </Pressable>
        </View>

        {/* 2. Signature Uzum Nasiya Purple Banner Card */}
        <Pressable
          onPress={handleRefreshCredit}
          className="rounded-2xl p-4 mb-3 bg-[#7000FF] active:opacity-90"
        >
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center gap-1.5 bg-white/20 rounded-full px-2.5 py-1">
              <Sparkles size={13} color="#FEF08A" />
              <Text className="text-white text-xs font-extrabold">DBazar Nasiya</Text>
            </View>
            <View className="bg-[#FEF08A] rounded-full px-2.5 py-1">
              <Text className="text-slate-900 text-xs font-extrabold tabular-nums">
                {discountPct}% ulgurji chegirma
              </Text>
            </View>
          </View>
          <Text className="text-purple-100 text-xs font-semibold">Nasiya limiti</Text>
          <View className="flex-row items-end justify-between mt-0.5">
            <Text
              className="text-white text-2xl font-black tabular-nums"
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {formatSomFromTiyin(creditTiyin)}
            </Text>
            <View className="bg-white rounded-xl px-3 py-1.5 flex-row items-center gap-1">
              <Text className="text-[#7000FF] text-xs font-extrabold">Limitni oshirish</Text>
              <ChevronRight size={14} color="#7000FF" />
            </View>
          </View>
        </Pressable>

        {/* 3. Two Side-by-Side Uzum Quick Tiles: "Faol buyurtmalar" & "Asosiy hamyon" */}
        <View className={`${isCompactPhone ? "flex-col" : "flex-row"} gap-3 mb-3`}>
          <Pressable
            onPress={() => setStatusBanner(`Faol buyurtmalar: ${activeOrdersCount} ta · Kod: ${latestOtpCode}`)}
            className="flex-1 bg-white rounded-2xl border border-slate-100 p-4 active:bg-slate-50"
          >
            <View className="w-9 h-9 rounded-full bg-amber-50 items-center justify-center mb-2">
              <Package size={18} color="#D97706" />
            </View>
            <Text className="text-slate-500 text-xs font-medium">Faol buyurtmalar</Text>
            <Text
              className="text-slate-900 text-base font-extrabold mt-0.5 tabular-nums"
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {activeOrdersCount} ta yo'lda
            </Text>
            <Text className="text-[#7000FF] text-xs font-bold mt-1 tabular-nums">
              Kod: {latestOtpCode}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleTopup}
            className="flex-1 bg-white rounded-2xl border border-slate-100 p-4 active:bg-slate-50"
          >
            <View className="w-9 h-9 rounded-full bg-[#F3E8FF] items-center justify-center mb-2">
              <Wallet size={18} color="#7000FF" />
            </View>
            <Text className="text-slate-500 text-xs font-medium">Asosiy hamyon</Text>
            <Text
              className="text-slate-900 text-base font-extrabold mt-0.5 tabular-nums"
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {formatSomFromTiyin(walletTiyin)}
            </Text>
            <Text className="text-emerald-600 text-xs font-bold mt-1">+ To'ldirish</Text>
          </Pressable>
        </View>

        {/* 4. Uzum Grouped Menu Sections */}
        <Text className="text-slate-400 text-xs font-bold uppercase px-1 mb-1.5">
          Buyurtmalar va Qabul
        </Text>
        <View className="bg-white rounded-2xl border border-slate-100 overflow-hidden mb-3">
          <Pressable
            onPress={() => setStatusBanner(`Haydovchiga aytiladigan kod: ${latestOtpCode}`)}
            className="min-h-[52px] px-4 py-3 flex-row items-center justify-between border-b border-slate-100 active:bg-slate-50"
          >
            <View className="flex-row items-center gap-3 flex-1">
              <View className="w-9 h-9 rounded-full bg-amber-50 items-center justify-center">
                <KeyRound size={18} color="#D97706" />
              </View>
              <Text className="text-slate-900 text-sm font-semibold">Haydovchiga aytiladigan kod</Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Text className="text-[#7000FF] text-xs font-extrabold tabular-nums">{latestOtpCode}</Text>
              <ChevronRight size={18} color="#94A3B8" />
            </View>
          </Pressable>

          <Pressable
            onPress={handleOneClickInbound}
            className="min-h-[52px] px-4 py-3 flex-row items-center justify-between active:bg-slate-50"
          >
            <View className="flex-row items-center gap-3 flex-1">
              <View className="w-9 h-9 rounded-full bg-emerald-50 items-center justify-center">
                <QrCode size={18} color="#16A34A" />
              </View>
              <Text className="text-slate-900 text-sm font-semibold">1 tugmada kirim (QR)</Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Text className="text-slate-500 text-xs font-semibold tabular-nums">
                {isQrInbounded ? "Kirim qilindi ✓" : latestWaybillQr}
              </Text>
              <ChevronRight size={18} color="#94A3B8" />
            </View>
          </Pressable>
        </View>

        <Text className="text-slate-400 text-xs font-bold uppercase px-1 mb-1.5">
          Do'kon, Kassa va Sozlamalar
        </Text>
        <View className="bg-white rounded-2xl border border-slate-100 overflow-hidden mb-3">
          <Pressable
            onPress={handleAddPos}
            className="min-h-[52px] px-4 py-3 flex-row items-center justify-between border-b border-slate-100 active:bg-slate-50"
          >
            <View className="flex-row items-center gap-3 flex-1">
              <View className="w-9 h-9 rounded-full bg-[#F3E8FF] items-center justify-center">
                <MonitorSmartphone size={18} color="#7000FF" />
              </View>
              <Text className="text-slate-900 text-sm font-semibold">Bog'langan kassa apparatlari</Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Text className="text-slate-500 text-xs font-semibold tabular-nums">{posCount} ta faol</Text>
              <ChevronRight size={18} color="#94A3B8" />
            </View>
          </Pressable>

          <Pressable
            onPress={handleToggleTelemetry}
            className="min-h-[52px] px-4 py-3 flex-row items-center justify-between border-b border-slate-100 active:bg-slate-50"
          >
            <View className="flex-row items-center gap-3 flex-1">
              <View className="w-9 h-9 rounded-full bg-teal-50 items-center justify-center">
                <Share2 size={18} color="#0D9488" />
              </View>
              <Text className="text-slate-900 text-sm font-semibold">
                Ta'minotchilarga qoldiqni ko'rsatish
              </Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Text className="text-emerald-600 text-xs font-semibold tabular-nums">
                {telemetryEnabled ? `Yoqilgan (${telemetryPermissionsCount} ta)` : "O'chirilgan"}
              </Text>
              <ChevronRight size={18} color="#94A3B8" />
            </View>
          </Pressable>

          <Pressable
            onPress={handleStoreCycle}
            className="min-h-[52px] px-4 py-3 flex-row items-center justify-between border-b border-slate-100 active:bg-slate-50"
          >
            <View className="flex-row items-center gap-3 flex-1">
              <View className="w-9 h-9 rounded-full bg-sky-50 items-center justify-center">
                <MapPin size={18} color="#0284C7" />
              </View>
              <Text className="text-slate-900 text-sm font-semibold">Yetkazib berish manzili</Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Text className="text-slate-500 text-xs font-medium" numberOfLines={1}>
                {currentAddress}
              </Text>
              <ChevronRight size={18} color="#94A3B8" />
            </View>
          </Pressable>

          <Pressable
            onPress={handleToggle2fa}
            className="min-h-[52px] px-4 py-3 flex-row items-center justify-between border-b border-slate-100 active:bg-slate-50"
          >
            <View className="flex-row items-center gap-3 flex-1">
              <View className="w-9 h-9 rounded-full bg-purple-50 items-center justify-center">
                <Lock size={18} color="#7000FF" />
              </View>
              <Text className="text-slate-900 text-sm font-semibold">Ikki bosqichli himoya va PIN</Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Text className="text-emerald-600 text-xs font-semibold">
                {twoFaActive ? "Yoqilgan" : "O'chirilgan"}
              </Text>
              <ChevronRight size={18} color="#94A3B8" />
            </View>
          </Pressable>

          <Pressable
            onPress={() => setStatusBanner("Qo'llab-quvvatlash: +998 71 200-00-00 (24/7)")}
            className="min-h-[52px] px-4 py-3 flex-row items-center justify-between active:bg-slate-50"
          >
            <View className="flex-row items-center gap-3 flex-1">
              <View className="w-9 h-9 rounded-full bg-slate-100 items-center justify-center">
                <HelpCircle size={18} color="#475569" />
              </View>
              <Text className="text-slate-900 text-sm font-semibold">Qo'llab-quvvatlash xizmati</Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Text className="text-slate-500 text-xs font-medium">24/7 aloqa</Text>
              <ChevronRight size={18} color="#94A3B8" />
            </View>
          </Pressable>
        </View>

        {/* 5. Logout & Version */}
        <View className="bg-white rounded-2xl border border-slate-100 overflow-hidden mb-3">
          <Pressable
            onPress={onLogout}
            className="min-h-[52px] px-4 py-3 flex-row items-center justify-center gap-2 active:bg-slate-50"
          >
            <LogOut size={18} color="#DC2626" />
            <Text className="text-red-600 text-sm font-bold">Hisobdan chiqish</Text>
          </Pressable>
        </View>

        <Text className="text-center text-slate-400 text-xs font-medium mt-1 mb-4 tabular-nums">
          DBazar v1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
