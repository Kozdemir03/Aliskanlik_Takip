import React, { useEffect } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ThemeProvider } from "@/src/hooks/useTheme";
import { AuthProvider } from "@/src/hooks/useAuth";
import useAuth from "@/src/hooks/useAuth";
import { bildirimIzniIste } from "@/src/utils/bildirimler";

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!, {
  unsavedChangesWarning: false,
});

function AuthGuard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (isLoading) return;
    const inTabs = segments[0] === "(tabs)";
    if (!user && inTabs) {
      router.replace("/giris");
    } else if (user && !inTabs) {
      router.replace("/(tabs)");
    }
  }, [user, isLoading, segments]);

  // Bildirim izni iste
  useEffect(() => {
    if (user) bildirimIzniIste();
  }, [user]);

  return null;
}

export default function RootLayout() {
  return (
    <ConvexProvider client={convex}>
      <ThemeProvider>
        <AuthProvider>
          <AuthGuard />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="giris" />
            <Stack.Screen name="kayit" />
            <Stack.Screen name="(tabs)" />
          </Stack>
        </AuthProvider>
      </ThemeProvider>
    </ConvexProvider>
  );
}
