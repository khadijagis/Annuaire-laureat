// app/_layout.tsx
import React from "react";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* ✅ Le seul endroit où Tabs est affiché */}
      <Stack.Screen name="(tabs)" />

      {/* ✅ Pages hors barre (détails, édition, etc.) */}
      <Stack.Screen name="modal" />
      <Stack.Screen name="edit-profile" />
    </Stack>
  );
}
