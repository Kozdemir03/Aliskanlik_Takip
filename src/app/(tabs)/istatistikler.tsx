import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Doc } from "@/convex/_generated/dataModel";
import useTheme from "@/src/hooks/useTheme";
import useAuth from "@/src/hooks/useAuth";

type Habit = Doc<"habits">;

// Üst üste streak hesapla
function streakHesapla(completedDates: number[]): number {
  if (!completedDates.length) return 0;
  const gunler = completedDates
    .map((d) => {
      const t = new Date(d);
      t.setHours(0, 0, 0, 0);
      return t.getTime();
    })
    .sort((a, b) => b - a);

  const benzersiz = [...new Set(gunler)];
  let streak = 0;
  let beklenen = new Date();
  beklenen.setHours(0, 0, 0, 0);

  for (const gun of benzersiz) {
    if (gun === beklenen.getTime()) {
      streak++;
      beklenen.setDate(beklenen.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function enUzunStreakHesapla(completedDates: number[]): number {
  if (!completedDates.length) return 0;
  const gunler = completedDates
    .map((d) => {
      const t = new Date(d);
      t.setHours(0, 0, 0, 0);
      return t.getTime();
    })
    .sort((a, b) => a - b);
  const benzersiz = [...new Set(gunler)];

  let max = 1;
  let current = 1;
  const BIR_GUN = 86400000;
  for (let i = 1; i < benzersiz.length; i++) {
    if (benzersiz[i] - benzersiz[i - 1] === BIR_GUN) {
      current++;
      if (current > max) max = current;
    } else {
      current = 1;
    }
  }
  return max;
}

function ilerlemeYuzde(habit: Habit): number {
  const gunler =
    habit.durationUnit === "saat"
      ? habit.targetDuration / 24
      : habit.durationUnit === "ay"
      ? habit.targetDuration * 30
      : habit.targetDuration;
  return Math.min(100, Math.round((habit.completedDates.length / gunler) * 100));
}

// Son 14 günlük aktivite haritası
function sonNGunlukAktivite(habit: Habit, n = 14): boolean[] {
  const bugun = new Date();
  bugun.setHours(0, 0, 0, 0);
  const result: boolean[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const gun = new Date(bugun);
    gun.setDate(gun.getDate() - i);
    const gunTs = gun.getTime();
    const tamamlandi = habit.completedDates.some((d) => {
      const t = new Date(d);
      t.setHours(0, 0, 0, 0);
      return t.getTime() === gunTs;
    });
    result.push(tamamlandi);
  }
  return result;
}

export default function IstatistiklerEkrani() {
  const { colors } = useTheme();
  const s = createStyles(colors);
  const { user } = useAuth();
  const [seciliId, setSeciliId] = useState<string | null>(null);

  const habits = useQuery(
    api.habits.getHabits,
    user ? { userId: user._id } : "skip"
  );

  if (!user) return null;

  const seciliHabit: Habit | null =
    habits?.find((h) => h._id === seciliId) ?? habits?.[0] ?? null;

  const streak = seciliHabit ? streakHesapla(seciliHabit.completedDates) : 0;
  const enUzunStreak = seciliHabit
    ? enUzunStreakHesapla(seciliHabit.completedDates)
    : 0;
  const ilerleme = seciliHabit ? ilerlemeYuzde(seciliHabit) : 0;
  const aktivite = seciliHabit ? sonNGunlukAktivite(seciliHabit, 14) : [];

  return (
    <LinearGradient colors={colors.gradients.background} style={s.container}>
      <StatusBar barStyle={colors.statusBarStyle} />
      <SafeAreaView style={s.safeArea}>
        {/* Header */}
        <View style={s.header}>
          <LinearGradient colors={colors.gradients.primary} style={s.headerIcon}>
            <Ionicons name="bar-chart" size={24} color="#fff" />
          </LinearGradient>
          <View>
            <Text style={s.headerTitle}>İstatistikler</Text>
            <Text style={s.headerSubtitle}>Alışkanlık takibini görüntüle</Text>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
        >
          {/* Alışkanlık seçici */}
          {habits && habits.length > 0 && (
            <View>
              <Text style={s.sectionTitle}>Alışkanlık Seç</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={s.seciciRow}
              >
                {habits.map((h) => {
                  const aktif = (seciliHabit?._id ?? habits[0]?._id) === h._id;
                  return (
                    <TouchableOpacity
                      key={h._id}
                      onPress={() => setSeciliId(h._id)}
                      activeOpacity={0.8}
                    >
                      {aktif ? (
                        <LinearGradient
                          colors={colors.gradients.primary}
                          style={s.seciciChip}
                        >
                          <Text style={[s.seciciChipText, { color: "#fff" }]}>
                            {h.name}
                          </Text>
                        </LinearGradient>
                      ) : (
                        <View style={[s.seciciChip, s.seciciChipPassive]}>
                          <Text style={[s.seciciChipText, { color: colors.textMuted }]}>
                            {h.name}
                          </Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {seciliHabit ? (
            <>
              {/* Alışkanlık başlığı */}
              <LinearGradient colors={colors.gradients.surface} style={s.card}>
                <Text style={s.cardHabitName}>{seciliHabit.name}</Text>
                {seciliHabit.description ? (
                  <Text style={s.cardHabitDesc}>{seciliHabit.description}</Text>
                ) : null}
                <View style={s.metaRow}>
                  <Ionicons name="flag-outline" size={14} color={colors.textMuted} />
                  <Text style={s.metaText}>
                    Hedef: {seciliHabit.targetDuration} {seciliHabit.durationUnit}
                  </Text>
                  <Ionicons name="calendar-outline" size={14} color={colors.textMuted} style={{ marginLeft: 12 }} />
                  <Text style={s.metaText}>
                    {new Date(seciliHabit.startDate).toLocaleDateString("tr-TR")}
                  </Text>
                </View>
              </LinearGradient>

              {/* İlerleme */}
              <LinearGradient colors={colors.gradients.surface} style={s.card}>
                <Text style={s.cardTitle}>Genel İlerleme</Text>
                <View style={s.progressBg}>
                  <LinearGradient
                    colors={colors.gradients.primary}
                    style={[s.progressFill, { width: `${ilerleme}%` }]}
                  />
                </View>
                <View style={s.progressLabelRow}>
                  <Text style={s.progressLabel}>%{ilerleme} tamamlandı</Text>
                  <Text style={s.progressLabel}>
                    {seciliHabit.completedDates.length} /{" "}
                    {seciliHabit.durationUnit === "ay"
                      ? seciliHabit.targetDuration * 30
                      : seciliHabit.durationUnit === "saat"
                      ? Math.ceil(seciliHabit.targetDuration / 24)
                      : seciliHabit.targetDuration}{" "}
                    gün
                  </Text>
                </View>
              </LinearGradient>

              {/* İstatistik kartları */}
              <View style={s.statsGrid}>
                <LinearGradient colors={colors.gradients.surface} style={s.statCard}>
                  <LinearGradient colors={colors.gradients.warning} style={s.statIcon}>
                    <Ionicons name="flame" size={20} color="#fff" />
                  </LinearGradient>
                  <Text style={s.statValue}>{streak}</Text>
                  <Text style={s.statLabel}>Güncel Streak</Text>
                </LinearGradient>

                <LinearGradient colors={colors.gradients.surface} style={s.statCard}>
                  <LinearGradient colors={colors.gradients.success} style={s.statIcon}>
                    <Ionicons name="trophy" size={20} color="#fff" />
                  </LinearGradient>
                  <Text style={s.statValue}>{enUzunStreak}</Text>
                  <Text style={s.statLabel}>En Uzun Streak</Text>
                </LinearGradient>

                <LinearGradient colors={colors.gradients.surface} style={s.statCard}>
                  <LinearGradient colors={colors.gradients.primary} style={s.statIcon}>
                    <Ionicons name="checkmark-circle" size={20} color="#fff" />
                  </LinearGradient>
                  <Text style={s.statValue}>{seciliHabit.completedDates.length}</Text>
                  <Text style={s.statLabel}>Toplam Gün</Text>
                </LinearGradient>

                <LinearGradient colors={colors.gradients.surface} style={s.statCard}>
                  <LinearGradient colors={colors.gradients.accent} style={s.statIcon}>
                    <Ionicons name="stats-chart" size={20} color="#fff" />
                  </LinearGradient>
                  <Text style={s.statValue}>%{ilerleme}</Text>
                  <Text style={s.statLabel}>Tamamlanma</Text>
                </LinearGradient>
              </View>

              {/* Son 14 gün aktivite */}
              <LinearGradient colors={colors.gradients.surface} style={s.card}>
                <Text style={s.cardTitle}>Son 14 Gün</Text>
                <View style={s.aktiviteGrid}>
                  {aktivite.map((yapildi, i) => (
                    <View
                      key={i}
                      style={[
                        s.aktiviteKutu,
                        { backgroundColor: yapildi ? colors.primary : colors.border },
                      ]}
                    />
                  ))}
                </View>
                <View style={s.aktiviteLegend}>
                  <View style={[s.aktiviteKutu, { backgroundColor: colors.border }]} />
                  <Text style={s.legendText}>Yapılmadı</Text>
                  <View style={[s.aktiviteKutu, { backgroundColor: colors.primary, marginLeft: 12 }]} />
                  <Text style={s.legendText}>Tamamlandı</Text>
                </View>
              </LinearGradient>
            </>
          ) : (
            <View style={s.bosContainer}>
              <LinearGradient colors={colors.gradients.empty} style={s.bosIkon}>
                <Ionicons name="bar-chart-outline" size={40} color={colors.textMuted} />
              </LinearGradient>
              <Text style={s.bosText}>Henüz alışkanlık yok</Text>
              <Text style={s.bosAlt}>Listeler sekmesinden alışkanlık ekle</Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const createStyles = (colors: any) =>
  StyleSheet.create({
    container: { flex: 1 },
    safeArea: { flex: 1 },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 16,
    },
    headerIcon: {
      width: 48,
      height: 48,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: "800",
      color: colors.text,
    },
    headerSubtitle: {
      fontSize: 13,
      color: colors.textMuted,
    },
    sectionTitle: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.textMuted,
      textTransform: "uppercase",
      letterSpacing: 0.8,
      marginHorizontal: 20,
      marginBottom: 8,
    },
    seciciRow: {
      paddingHorizontal: 20,
      gap: 8,
      marginBottom: 16,
    },
    seciciChip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
    },
    seciciChipPassive: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    seciciChipText: {
      fontSize: 13,
      fontWeight: "600",
    },
    card: {
      marginHorizontal: 16,
      marginBottom: 12,
      borderRadius: 18,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardTitle: {
      fontSize: 14,
      fontWeight: "700",
      color: colors.textMuted,
      textTransform: "uppercase",
      letterSpacing: 0.8,
      marginBottom: 12,
    },
    cardHabitName: {
      fontSize: 18,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 4,
    },
    cardHabitDesc: {
      fontSize: 13,
      color: colors.textMuted,
      marginBottom: 8,
    },
    metaRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    metaText: {
      fontSize: 12,
      color: colors.textMuted,
    },
    progressBg: {
      height: 12,
      backgroundColor: colors.border,
      borderRadius: 6,
      overflow: "hidden",
      marginBottom: 8,
    },
    progressFill: {
      height: "100%",
      borderRadius: 6,
    },
    progressLabelRow: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    progressLabel: {
      fontSize: 12,
      color: colors.textMuted,
      fontWeight: "600",
    },
    statsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      paddingHorizontal: 16,
      gap: 10,
      marginBottom: 12,
    },
    statCard: {
      flex: 1,
      minWidth: "44%",
      borderRadius: 16,
      padding: 14,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    statIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 8,
    },
    statValue: {
      fontSize: 24,
      fontWeight: "800",
      color: colors.text,
    },
    statLabel: {
      fontSize: 11,
      color: colors.textMuted,
      textAlign: "center",
      marginTop: 2,
    },
    aktiviteGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
      marginBottom: 10,
    },
    aktiviteKutu: {
      width: 18,
      height: 18,
      borderRadius: 4,
    },
    aktiviteLegend: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    legendText: {
      fontSize: 11,
      color: colors.textMuted,
    },
    bosContainer: {
      alignItems: "center",
      paddingVertical: 60,
    },
    bosIkon: {
      width: 88,
      height: 88,
      borderRadius: 44,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 16,
    },
    bosText: {
      fontSize: 18,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 6,
    },
    bosAlt: {
      fontSize: 13,
      color: colors.textMuted,
    },
  });
