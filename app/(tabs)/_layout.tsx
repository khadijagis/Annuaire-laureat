import React from "react";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

const BLACK = "#111111";
const ACTIVE = "#DFECC6";   // vert clair
const INACTIVE = "#7B8B6A"; // vert/gris

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        // ✅ barre du bas NOIRE (même couleur que la barre du haut)
        tabBarStyle: {
          backgroundColor: BLACK,
          borderTopWidth: 1,
          borderTopColor: "#2F3E1F",
          height: 120,
          paddingBottom: 10,
          paddingTop: 8,
        },

        tabBarActiveTintColor: ACTIVE,
        tabBarInactiveTintColor: INACTIVE,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
      }}
    >
      {/* ✅ فقط 4 onglets */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ size, color }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="inscription"
        options={{
          title: "Inscription",
          tabBarIcon: ({ size, color }) => (
            <Ionicons name="person-add" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="annuaire"
        options={{
          title: "Annuaire",
          tabBarIcon: ({ size, color }) => (
            <Ionicons name="book" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="map"
        options={{
          title: "Carte",
          tabBarIcon: ({ size, color }) => (
            <Ionicons name="map" size={size} color={color} />
          ),
        }}
      />

      {/* 🚫 cacher TOUT le reste (explore, profil, etc.) */}
      <Tabs.Screen name="explore" options={{ href: null }} />
      <Tabs.Screen name="profil" options={{ href: null }} />
      <Tabs.Screen name="FiliereSelection" options={{ href: null }} />
      <Tabs.Screen name="PromotionSelection" options={{ href: null }} />
      <Tabs.Screen name="ProfileUpload" options={{ href: null }} />
      <Tabs.Screen name="LocationFieldRN" options={{ href: null }} />
    </Tabs>
  );
}
