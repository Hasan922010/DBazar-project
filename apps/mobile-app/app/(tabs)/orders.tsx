/**
 * DBazar Mobile Buyer Orders Tab (`apps/mobile-app/app/(tabs)/orders.tsx`)
 * "Buyurtmalar" — Active deliveries, secret 6-digit driver OTP code ("Haydovchiga aytiladigan kod"),
 * and 1-Click QR Waybill Auto-Inbound ("1 tugmada kirim (QR)").
 */
import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { KeyRound, QrCode, Truck } from "lucide-react-native";

export default function BuyerOrdersTabScreen() {
  const [inbounded, setInbounded] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-[#F8FAFC]" style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <ScrollView
        className="flex-1 px-4 pt-3"
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-white rounded-2xl border border-slate-100 p-4 mb-3">
          <Text className="text-slate-900 text-base font-extrabold">
            Faol buyurtmalar va Qabul kodlari
          </Text>
          <Text className="text-slate-500 text-xs mt-1">
            Haydovchi yetib kelganda 6 xonali kodni ayting yoki QR orqali 1 tugmada kassaga kirim qiling
          </Text>
        </View>

        <View className="bg-white rounded-2xl border border-slate-100 p-4 mb-3">
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center gap-2">
              <Truck size={18} color="#2563EB" />
              <Text className="text-slate-900 text-sm font-extrabold">Roison Foods Factory</Text>
            </View>
            <View
              className={`px-2.5 py-1 rounded-full ${
                inbounded ? "bg-emerald-50" : "bg-amber-50"
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  inbounded ? "text-emerald-700" : "text-amber-700"
                }`}
              >
                {inbounded ? "Kassaga kirim qilindi ✓" : "Yo'lda (15 daqiqada)"}
              </Text>
            </View>
          </View>

          <Text className="text-slate-700 text-xs font-semibold mb-3 tabular-nums">
            Buyurtma summasi: 990 000 so'm (Xavfsiz to'lovda himoyalangan)
          </Text>

          <Pressable className="min-h-[52px] px-3.5 py-2.5 rounded-xl bg-blue-50 border border-blue-200 flex-row items-center justify-between mb-2 active:bg-slate-50">
            <View className="flex-row items-center gap-2">
              <KeyRound size={16} color="#2563EB" />
              <Text className="text-slate-700 text-xs font-semibold">Haydovchiga aytiladigan kod</Text>
            </View>
            <Text className="text-blue-700 text-sm font-extrabold tabular-nums">482910</Text>
          </Pressable>

          <Pressable
            onPress={() => setInbounded(true)}
            className="min-h-[52px] px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex-row items-center justify-between active:bg-slate-50"
          >
            <View className="flex-row items-center gap-2">
              <QrCode size={16} color="#16A34A" />
              <Text className="text-slate-700 text-xs font-semibold">1 tugmada kirim (QR)</Text>
            </View>
            <Text className="text-emerald-700 text-sm font-extrabold tabular-nums">
              {inbounded ? "Kirim qilindi ✓" : "WB-ROISON202611"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
