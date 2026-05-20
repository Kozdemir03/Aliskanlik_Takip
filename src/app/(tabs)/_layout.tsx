import React, { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Doc } from "@/convex/_generated/dataModel";
import useTheme from "@/src/hooks/useTheme";
import useAuth from "@/src/hooks/useAuth";
import CezaModal from "@/src/components/CezaModal";
import { cezaAktifMi, cezaKapatmaAnahtari } from "@/src/utils/cezaKontrol";

type Habit = Doc<"habits">;

function CezaKontrolcusu({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const habits = useQuery(
    api.habits.getHabits,
    user ? { userId: user._id } : "skip"
  );
  const [aktifCeza, setAktifCeza] = useState<Habit | null>(null);

  const cezalariKontrolEt = useCallback(async () => {
    if (!habits || habits.length === 0) return;

    for (const habit of habits) {
      if (!cezaAktifMi(habit)) continue;

      // Bugün için zaten kapatıldı mı?
      const key = cezaKapatmaAnahtari(habit._id);
      const kapatildi = await AsyncStorage.getItem(key);
      if (kapatildi) continue;

      setAktifCeza(habit);
      return;
    }
    setAktifCeza(null);
  }, [habits]);

  // Habits değişince kontrol et
  useEffect(() => {
    cezalariKontrolEt();
  }, [cezalariKontrolEt]);

  // Uygulama ön plana gelince kontrol et
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") cezalariKontrolEt();
    });
    return () => sub.remove();
  }, [cezalariKontrolEt]);

  const handleCezaKapat = async () => {
    if (!aktifCeza) return;
    const key = cezaKapatmaAnahtari(aktifCeza._id);
    await AsyncStorage.setItem(key, "true");
    setAktifCeza(null);
    // Bir sonraki ceza var mı?
    setTimeout(cezalariKontrolEt, 300);
  };

  return (
    <>
      {children}
      {aktifCeza && (
        <CezaModal habit={aktifCeza} onKapat={handleCezaKapat} />
      )}
    </>
  );
}

export default function TabsLayout() {
  const { colors } = useTheme();

  return (
    <CezaKontrolcusu>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            height: 84,
            paddingBottom: 28,
            paddingTop: 8,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Listeler",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="list-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="istatistikler"
          options={{
            title: "İstatistikler",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="bar-chart-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="ayarlar"
          options={{
            title: "Ayarlar",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="settings-outline" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
    </CezaKontrolcusu>
  );
}
