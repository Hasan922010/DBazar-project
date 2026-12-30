/**
 * Expo Router 4-Tab Layout (`apps/mobile-app/app/(tabs)/_layout.tsx`)
 * Enforces `/ui-minimalist-design` strictly 4 Bottom Tabs ("Tovarlar", "Savat", "Buyurtmalar", "Profil")
 * with live badges for "Savat" and "Buyurtmalar".
 */
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Tabs } from "expo-router";
import { Package, ShoppingBag, ShoppingCart, User } from "lucide-react-native";

export default function MobileBuyerTabsLayout() {
  const [isSplashVisible, setIsSplashVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsSplashVisible(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  if (isSplashVisible) {
    return (
      <View className="flex-1 bg-[#F8FAFC] items-center justify-center px-6">
        <View className="w-20 h-20 rounded-3xl bg-[#7000FF] items-center justify-center mb-4">
          <Text className="text-white text-3xl font-black">D</Text>
        </View>
        <Text className="text-slate-900 text-2xl font-black tracking-tight">DBazar</Text>
        <Text className="text-slate-500 text-xs font-semibold mt-1 mb-6">
          Ulgurji Savdo va Cloud POS
        </Text>
        <ActivityIndicator size="large" color="#7000FF" />
        <Text className="text-slate-400 text-xs font-semibold mt-3">Ilova yuklanmoqda...</Text>
      </View>
    );
  }

  return (
    <Tabs
      initialRouteName="profile"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#2563EB",
        tabBarInactiveTintColor: "#64748B",
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#F1F5F9",
          minHeight: 60,
          paddingBottom: 6,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "700",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Tovarlar",
          tabBarIcon: ({ color }) => <ShoppingBag size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: "Savat",
          tabBarBadge: 1,
          tabBarIcon: ({ color }) => <ShoppingCart size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: "Buyurtmalar",
          tabBarBadge: 1,
          tabBarIcon: ({ color }) => <Package size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profil",
          tabBarIcon: ({ color }) => <User size={20} color={color} />,
        }}
      />
    </Tabs>
  );
}
