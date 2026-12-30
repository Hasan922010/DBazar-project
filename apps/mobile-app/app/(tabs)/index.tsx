/**
 * DBazar Mobile Online Market Home (`apps/mobile-app/app/(tabs)/index.tsx`)
 * Brand-new Liquid Glass / Glassmorphism Online Market ("Tovarlar") for Expo + NativeWind + lucide-react-native:
 * - Soft ambient glass backdrop (`#F8FAFC`), frosted translucent glass cards (`bg-white/75 border border-white/80`)
 * - Glass Top Header with active store switcher pill & wallet balance chip
 * - Glass Hero Promo Banner ("5% Ulgurji Chegirma + Foizsiz Nasiya")
 * - Horizontal Glass Category Filter Pills & Responsive 2-Column Glass Product Grid
 */
import React, { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Plus, Search, Sparkles, Wallet } from "lucide-react-native";

const CATEGORIES = ["Barchasi", "Yog'-moy", "Un va don", "Shakar", "Ichimliklar", "Sut mahsulotlari"];

const CATALOG_ITEMS = [
  {
    id: "11111111-1111-1111-1111-111111111111",
    name: "Oliya yog'i 1L",
    sellerName: "Roison Foods",
    category: "Yog'-moy",
    badge: "-8% ulgurji",
    symbol: "🌻",
    basePriceSom: "18 000 so'm",
    tierLabel: "50+: 16 500 so'm",
  },
  {
    id: "22222222-1111-1111-1111-111111111111",
    name: "Bug'doy uni 50kg",
    sellerName: "Tashkent Agro",
    category: "Un va don",
    badge: "-5% ulgurji",
    symbol: "🌾",
    basePriceSom: "220 000 so'm",
    tierLabel: "10+: 210 000 so'm",
  },
  {
    id: "33333333-1111-1111-1111-111111111111",
    name: "Kristall Shakar 25kg",
    sellerName: "Xorazm Shakar",
    category: "Shakar",
    badge: "-5% ulgurji",
    symbol: "🧊",
    basePriceSom: "325 000 so'm",
    tierLabel: "20+: 310 000 so'm",
  },
  {
    id: "44444444-1111-1111-1111-111111111111",
    name: "Chortoq 1.5L (6x)",
    sellerName: "Chortoq",
    category: "Ichimliklar",
    badge: "-10% ulgurji",
    symbol: "💧",
    basePriceSom: "36 000 so'm",
    tierLabel: "20+: 32 400 so'm",
  },
  {
    id: "55555555-1111-1111-1111-111111111111",
    name: "Musaffo Sut (12x)",
    sellerName: "Toshkent Sut",
    category: "Sut mahsulotlari",
    badge: "-7% ulgurji",
    symbol: "🥛",
    basePriceSom: "144 000 so'm",
    tierLabel: "10+: 134 000 so'm",
  },
  {
    id: "66666666-1111-1111-1111-111111111111",
    name: "Lazer Guruch 25kg",
    sellerName: "Xorazm Don",
    category: "Un va don",
    badge: "-6% ulgurji",
    symbol: "🍚",
    basePriceSom: "460 000 so'm",
    tierLabel: "5+: 432 000 so'm",
  },
];

export default function BuyerGlassMarketScreen() {
  const { width } = useWindowDimensions();
  const isCompact = width < 360;
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Barchasi");

  const filtered = CATALOG_ITEMS.filter((item) => {
    const matchesCategory = selectedCategory === "Barchasi" || item.category === selectedCategory;
    const matchesQuery = !query.trim() || item.name.toLowerCase().includes(query.trim().toLowerCase());
    return matchesCategory && matchesQuery;
  });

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
        {/* Glass Top Header */}
        <View className="bg-white/80 rounded-3xl border border-white p-4 mb-3 shadow-sm">
          <View className="flex-row items-center justify-between mb-3">
            <View>
              <Text className="text-blue-600 text-xs font-bold">DBazar Market · Ulgurji</Text>
              <Text className="text-slate-900 text-base font-extrabold">Baraka Minimarket #1</Text>
            </View>
            <View className="bg-blue-50/90 border border-blue-200 rounded-full px-3 py-1.5 flex-row items-center gap-1.5">
              <Wallet size={14} color="#2563EB" />
              <Text className="text-blue-700 text-xs font-extrabold tabular-nums">4 500 000 so'm</Text>
            </View>
          </View>

          <View className="flex-row items-center bg-slate-50/90 border border-slate-200/80 rounded-2xl px-3.5 min-h-[48px]">
            <Search size={18} color="#64748B" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Tovar, brend yoki shtrix-kod qidirish..."
              className="flex-1 ml-2 text-sm text-slate-900"
            />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3 flex-row">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-full border mr-2 min-h-[40px] justify-center ${
                    active ? "bg-blue-600 border-blue-500" : "bg-white/80 border-slate-200"
                  }`}
                >
                  <Text className={`text-xs font-bold ${active ? "text-white" : "text-slate-700"}`}>
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Glass Promo Hero Banner */}
        <View className="bg-blue-600 rounded-3xl p-4 mb-3 border border-blue-400/50">
          <View className="flex-row items-center gap-1.5 mb-1">
            <Sparkles size={14} color="#DBEAFE" />
            <Text className="text-blue-100 text-xs font-bold">Zavoddan to'g'ridan-to'g'ri</Text>
          </View>
          <Text className="text-white text-lg font-extrabold">5% Ulgurji Chegirma + Foizsiz Nasiya</Text>
          <Text className="text-blue-100 text-xs mt-1 tabular-nums">
            Nasiya limiti: 5 000 000 so'm · Yetkazib berish bepul
          </Text>
        </View>

        {/* 2-Column Glass Product Grid */}
        <View className="flex-row flex-wrap justify-between">
          {filtered.map((item) => (
            <View
              key={item.id}
              className={`${isCompact ? "w-full" : "w-[48.5%]"} bg-white/85 rounded-2xl border border-white p-3 mb-3 shadow-xs`}
            >
              <View className="h-24 rounded-xl bg-blue-50/80 items-center justify-center mb-2 relative">
                <View className="absolute top-2 left-2 bg-white/90 px-2 py-0.5 rounded-full">
                  <Text className="text-emerald-700 text-[10px] font-extrabold">{item.badge}</Text>
                </View>
                <Text className="text-3xl">{item.symbol}</Text>
              </View>
              <Text className="text-slate-400 text-[11px] font-semibold" numberOfLines={1}>
                {item.sellerName}
              </Text>
              <Text className="text-slate-900 text-sm font-extrabold mt-0.5" numberOfLines={1}>
                {item.name}
              </Text>
              <Text className="text-slate-400 text-xs tabular-nums mt-1">{item.basePriceSom}</Text>
              <Text className="text-emerald-600 text-xs font-extrabold tabular-nums">{item.tierLabel}</Text>
              <Pressable
                className="mt-2.5 min-h-[48px] rounded-xl bg-blue-50 border border-blue-200 flex-row items-center justify-center gap-1 active:bg-slate-50"
                accessibilityRole="button"
                accessibilityLabel={`${item.name} savatga qo'shish`}
              >
                <Plus size={16} color="#2563EB" />
                <Text className="text-blue-700 text-xs font-extrabold">Savatga</Text>
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
