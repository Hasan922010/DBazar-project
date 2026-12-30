/**
 * DBazar Mobile Buyer Cart Tab (`apps/mobile-app/app/(tabs)/cart.tsx`)
 * "Savat" — Line item quantity "+" / "-" / remove controls, Tiered Wholesale Price calculation,
 * and Payment Source selection ("Asosiy hamyon" vs "Nasiya limiti (5% chegirma)").
 */
import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Minus, Plus, ShieldCheck, Trash2, Wallet } from "lucide-react-native";

export default function BuyerCartTabScreen() {
  const [qty, setQty] = useState(50);
  const [payMethod, setPayMethod] = useState<"WALLET" | "NASIYA">("WALLET");

  const unitPriceSom = qty >= 50 ? 16_500 : 18_000;
  const rawTotalSom = qty * unitPriceSom;
  const finalTotalSom = payMethod === "NASIYA" ? Math.round(rawTotalSom * 0.95) : rawTotalSom;

  return (
    <SafeAreaView className="flex-1 bg-[#F8FAFC]" style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <ScrollView
        className="flex-1 px-4 pt-3"
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-white rounded-2xl border border-slate-100 p-4 mb-3">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-slate-900 text-base font-extrabold">Savatdagi ulgurji tovarlar</Text>
            <Pressable
              onPress={() => setQty(0)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 active:bg-slate-50"
            >
              <Text className="text-slate-600 text-xs font-bold">Tozalash</Text>
            </Pressable>
          </View>

          {qty > 0 ? (
            <View className="bg-slate-50 rounded-xl border border-slate-200 p-3">
              <View className="flex-row items-center justify-between">
                <Text className="text-slate-900 text-sm font-bold flex-1">
                  Kungaboqar yog'i Oliya (1 Litr PET)
                </Text>
                <Pressable onPress={() => setQty(0)} className="p-1.5">
                  <Trash2 size={16} color="#DC2626" />
                </Pressable>
              </View>
              <Text className="text-emerald-600 text-xs font-semibold mt-0.5 tabular-nums">
                {qty >= 50 ? "50+ ulgurji chegirma: 16 500 so'm/dona" : "Asosiy narx: 18 000 so'm/dona"}
              </Text>
              <View className="flex-row items-center justify-between mt-3 pt-2.5 border-t border-slate-200">
                <View className="flex-row items-center gap-2">
                  <Pressable
                    onPress={() => setQty((q) => Math.max(0, q - 10))}
                    className="w-10 h-10 rounded-lg bg-white border border-slate-300 items-center justify-center active:bg-slate-50"
                  >
                    <Minus size={16} color="#0F172A" />
                  </Pressable>
                  <Text className="text-slate-900 text-sm font-extrabold px-2 tabular-nums">
                    {qty} dona
                  </Text>
                  <Pressable
                    onPress={() => setQty((q) => q + 10)}
                    className="w-10 h-10 rounded-lg bg-white border border-slate-300 items-center justify-center active:bg-slate-50"
                  >
                    <Plus size={16} color="#0F172A" />
                  </Pressable>
                </View>
                <Text className="text-slate-900 text-sm font-extrabold tabular-nums">
                  {rawTotalSom.toLocaleString("ru-RU")} so'm
                </Text>
              </View>
            </View>
          ) : (
            <Text className="text-slate-400 text-xs text-center py-6">
              Savat bo'sh. "Tovarlar" bo'limidan + tugmasini bosing.
            </Text>
          )}
        </View>

        <View className="bg-white rounded-2xl border border-slate-100 p-4 mb-3">
          <Text className="text-slate-900 text-sm font-extrabold mb-2.5">To'lov manbasini tanlang</Text>
          <Pressable
            onPress={() => setPayMethod("WALLET")}
            className={`min-h-[52px] px-4 py-3 rounded-xl border mb-2 flex-row items-center justify-between active:bg-slate-50 ${
              payMethod === "WALLET" ? "bg-blue-50 border-blue-600" : "bg-white border-slate-200"
            }`}
          >
            <View className="flex-row items-center gap-2.5">
              <Wallet size={18} color="#2563EB" />
              <Text className="text-slate-900 text-sm font-bold">Asosiy hamyon (6 000 000 so'm)</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => setPayMethod("NASIYA")}
            className={`min-h-[52px] px-4 py-3 rounded-xl border flex-row items-center justify-between active:bg-slate-50 ${
              payMethod === "NASIYA" ? "bg-emerald-50 border-emerald-600" : "bg-white border-slate-200"
            }`}
          >
            <View className="flex-row items-center gap-2.5">
              <ShieldCheck size={18} color="#16A34A" />
              <Text className="text-slate-900 text-sm font-bold">Nasiya limiti (5% ulgurji chegirma)</Text>
            </View>
            <Text className="text-emerald-700 text-xs font-extrabold tabular-nums">
              {finalTotalSom.toLocaleString("ru-RU")} so'm
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
