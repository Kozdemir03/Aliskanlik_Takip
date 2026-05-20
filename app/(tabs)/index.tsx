import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  StatusBar,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Doc, Id } from "@/convex/_generated/dataModel";
import useTheme from "@/hooks/useTheme";
import useAuth from "@/hooks/useAuth";
import HabitEkleModal from "@/components/HabitEkleModal";
import HabitKart from "@/components/HabitKart";
import EmptyState from "@/components/EmptyState";
import { bildirimIptal, saatBildirimiPlanla, gunBildirimiPlanla, iletilmisbildirimleriTemizle } from "@/utils/bildirimler";

type Habit = Doc<"habits">;

function bugunTamamlandi(h: Habit) {
  const bugunStr = new Date().toDateString();
  return h.completedDates.some((d) => new Date(d).toDateString() === bugunStr);
}

export default function LiistelerEkrani() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [modalAcik, setModalAcik] = useState(false);

  const habits = useQuery(
    api.habits.getHabits,
    user ? { userId: user._id } : "skip"
  );
  const toggleCheckIn = useMutation(api.habits.toggleTodayCheckIn);
  const addCheckIn = useMutation(api.habits.addCheckIn);
  const habitSil = useMutation(api.habits.deleteHabit);

  if (!user) return null;

  const handleTikle = async (id: Id<"habits">) => {
    const habit = habits?.find((h) => h._id === id);
    if (!habit) return;

    try {
      if (habit.durationUnit === "saat") {
        // Saat modunda her tiklemede yeni timestamp ekle + bildirimi yenile
        await addCheckIn({ id });
        await saatBildirimiPlanla({
          _id: id,
          name: habit.name,
          penalty: habit.penalty,
          intervalHours: habit.intervalHours,
          intervalMinutes: habit.intervalMinutes,
        });
      } else {
        // Gün modunda: zaten tiklendiyse geri açılamaz
        const bugunTamamlandi = habit.completedDates.some(
          (d) => new Date(d).toDateString() === new Date().toDateString()
        );
        if (bugunTamamlandi) return; // sessizce yoksay
        await toggleCheckIn({ id });
        // Tamamlandı — iletilmiş bildirimleri temizle ve yarına yeniden planla
        await iletilmisbildirimleriTemizle();
        await gunBildirimiPlanla({
          _id: id,
          name: habit.name,
          penalty: habit.penalty,
          dailyTargetTime: habit.dailyTargetTime,
        });
      }
    } catch {
      Alert.alert("Hata", "İşlem gerçekleştirilemedi.");
    }
  };

  const handleSil = (id: Id<"habits">, ad: string) => {
    Alert.alert(
      "Alışkanlığı Sil",
      `"${ad}" alışkanlığını silmek istediğine emin misin?`,
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            await bildirimIptal(id);
            await habitSil({ id });
          },
        },
      ]
    );
  };

  const bugunTamamlananSayi = habits?.filter(bugunTamamlandi).length ?? 0;
  const toplamSayi = habits?.length ?? 0;
  const yukleniyor = habits === undefined;

  return (
    <LinearGradient colors={colors.gradients.background} style={s.container}>
      <StatusBar barStyle={colors.statusBarStyle} />
      <SafeAreaView style={s.safeArea}>

        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={[s.headerTitle, { color: colors.text }]}>
              Merhaba, {user.name} 👋
            </Text>
            <Text style={[s.headerSub, { color: colors.textMuted }]}>
              {toplamSayi > 0
                ? `${bugunTamamlananSayi} / ${toplamSayi} alışkanlık tamamlandı`
                : "Henüz alışkanlık yok — ekle!"}
            </Text>
          </View>
          {toplamSayi > 0 && (
            <View style={[s.rozetKutu, { backgroundColor: colors.primary + "20" }]}>
              <Text style={[s.rozetMetni, { color: colors.primary }]}>
                {Math.round((bugunTamamlananSayi / toplamSayi) * 100)}%
              </Text>
            </View>
          )}
        </View>

        {/* Genel progress */}
        {toplamSayi > 0 && (
          <View style={s.genelProgress}>
            <View style={[s.progressBg, { backgroundColor: colors.border }]}>
              <LinearGradient
                colors={colors.gradients.primary}
                style={[
                  s.progressDolu,
                  { width: `${Math.round((bugunTamamlananSayi / toplamSayi) * 100)}%` as any },
                ]}
              />
            </View>
          </View>
        )}

        {/* Liste */}
        {yukleniyor ? (
          <View style={s.yukleniyor}>
            <Ionicons name="hourglass-outline" size={36} color={colors.textMuted} />
            <Text style={[s.yukleniyorMetni, { color: colors.textMuted }]}>Yükleniyor...</Text>
          </View>
        ) : (
          <FlatList
            data={habits}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => (
              <HabitKart
                habit={item}
                onTikle={handleTikle}
                onSil={handleSil}
              />
            )}
            ListEmptyComponent={EmptyState}
            style={s.liste}
            contentContainerStyle={s.listeIcerik}
            showsVerticalScrollIndicator={false}
          />
        )}

        {/* FAB */}
        <TouchableOpacity
          onPress={() => setModalAcik(true)}
          activeOpacity={0.85}
          style={s.fabWrapper}
        >
          <LinearGradient colors={colors.gradients.primary} style={s.fab}>
            <Ionicons name="add" size={30} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </SafeAreaView>

      <HabitEkleModal
        visible={modalAcik}
        onKapat={() => setModalAcik(false)}
        userId={user._id}
      />
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  headerSub: {
    fontSize: 13,
    marginTop: 2,
  },
  rozetKutu: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  rozetMetni: {
    fontSize: 16,
    fontWeight: "800",
  },
  genelProgress: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  progressBg: {
    height: 6,
    borderRadius: 99,
    overflow: "hidden",
  },
  progressDolu: {
    height: 6,
    borderRadius: 99,
  },
  liste: { flex: 1 },
  listeIcerik: {
    paddingHorizontal: 16,
    paddingBottom: 100,
    flexGrow: 1,
  },
  yukleniyor: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  yukleniyorMetni: {
    fontSize: 14,
  },
  fabWrapper: {
    position: "absolute",
    bottom: 24,
    alignSelf: "center",
  },
  fab: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7c3aed",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
  },
});
