import React, { useState, useEffect } from "react";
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
import useTheme from "@/hooks/useTheme";
import useAuth from "@/hooks/useAuth";

type Habit = Doc<"habits">;

// ─── Yardımcı fonksiyonlar ───────────────────────────────────────────────────

function streakHesapla(completedDates: number[]): number {
  if (!completedDates.length) return 0;
  const gunler = completedDates
    .map((d) => { const t = new Date(d); t.setHours(0,0,0,0); return t.getTime(); })
    .sort((a, b) => b - a);
  const benzersiz = [...new Set(gunler)];
  let streak = 0;
  const beklenen = new Date(); beklenen.setHours(0,0,0,0);
  for (const gun of benzersiz) {
    if (gun === beklenen.getTime()) { streak++; beklenen.setDate(beklenen.getDate() - 1); }
    else break;
  }
  return streak;
}

function enUzunStreakHesapla(completedDates: number[]): number {
  if (!completedDates.length) return 0;
  const gunler = completedDates
    .map((d) => { const t = new Date(d); t.setHours(0,0,0,0); return t.getTime(); })
    .sort((a, b) => a - b);
  const benzersiz = [...new Set(gunler)];
  let max = 1, current = 1;
  const BIR_GUN = 86400000;
  for (let i = 1; i < benzersiz.length; i++) {
    if (benzersiz[i] - benzersiz[i - 1] === BIR_GUN) { current++; if (current > max) max = current; }
    else current = 1;
  }
  return max;
}

function ilerlemeYuzde(habit: Habit): number {
  if (habit.durationUnit === "saat") return 0;
  const hedef = habit.targetDays ?? 0;
  if (hedef <= 0) return 0;
  return Math.min(100, Math.round((habit.completedDates.length / hedef) * 100));
}

/**
 * Deadline'a kalan zaman bilgisi.
 * yuzde: 0 = henüz başlamadı → 100 = süre doldu/tamamlandı
 */
function kalanZamanBilgisi(
  habit: Habit,
  simdi: Date
): { yuzde: number; kalanMetni: string; renk: "safe" | "warn" | "danger" | "done" } {
  const bugunStr = simdi.toDateString();

  if (habit.durationUnit === "gün") {
    const tamamlandi = habit.completedDates.some(
      (d) => new Date(d).toDateString() === bugunStr
    );
    if (tamamlandi) return { yuzde: 100, kalanMetni: "✓ Bugün tamamlandı", renk: "done" };

    if (!habit.dailyTargetTime) return { yuzde: 0, kalanMetni: "Hedef saat ayarlanmamış", renk: "safe" };

    const [hedefSaat, hedefDakika] = habit.dailyTargetTime.split(":").map(Number);
    const simdiDakika = simdi.getHours() * 60 + simdi.getMinutes();
    const hedefToplam = hedefSaat * 60 + hedefDakika;

    if (simdiDakika >= hedefToplam) {
      return { yuzde: 100, kalanMetni: "⛔ Süre doldu — ceza aktif!", renk: "danger" };
    }

    const yuzde = Math.round((simdiDakika / hedefToplam) * 100);
    const kalanDakika = hedefToplam - simdiDakika;
    const ks = Math.floor(kalanDakika / 60);
    const kd = kalanDakika % 60;
    const kalanMetni = ks > 0 ? `⏱ ${ks} saat ${kd} dk kaldı` : `⏱ ${kd} dakika kaldı`;
    const renk: "safe" | "warn" | "danger" = yuzde >= 90 ? "danger" : yuzde >= 70 ? "warn" : "safe";
    return { yuzde, kalanMetni, renk };
  } else {
    const toplamDakika = (habit.intervalHours ?? 0) * 60 + (habit.intervalMinutes ?? 0);
    if (toplamDakika <= 0) return { yuzde: 0, kalanMetni: "Aralık tanımlı değil", renk: "safe" };

    const sonTikMs = habit.completedDates.length > 0
      ? Math.max(...habit.completedDates)
      : habit.startDate;

    const gecenDakika = (simdi.getTime() - sonTikMs) / 60000;
    const kalanDakika = Math.max(0, toplamDakika - gecenDakika);
    const yuzde = Math.min(100, Math.round((gecenDakika / toplamDakika) * 100));

    if (yuzde >= 100) return { yuzde: 100, kalanMetni: "⛔ Süre doldu — ceza aktif!", renk: "danger" };

    const ks = Math.floor(kalanDakika / 60);
    const kd = Math.floor(kalanDakika % 60);
    const kalanMetni = ks > 0 ? `⏱ ${ks} saat ${kd} dk kaldı` : `⏱ ${Math.floor(kalanDakika)} dakika kaldı`;
    const renk: "safe" | "warn" | "danger" = yuzde >= 90 ? "danger" : yuzde >= 70 ? "warn" : "safe";
    return { yuzde, kalanMetni, renk };
  }
}

function sonNGunlukAktivite(habit: Habit, n = 14): boolean[] {
  const bugun = new Date(); bugun.setHours(0,0,0,0);
  const result: boolean[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const gun = new Date(bugun); gun.setDate(gun.getDate() - i);
    const gunTs = gun.getTime();
    result.push(habit.completedDates.some((d) => {
      const t = new Date(d); t.setHours(0,0,0,0); return t.getTime() === gunTs;
    }));
  }
  return result;
}

// ─── Ekran ───────────────────────────────────────────────────────────────────

export default function IstatistiklerEkrani() {
  const { colors } = useTheme();
  const s = createStyles(colors);
  const { user } = useAuth();
  const [seciliId, setSeciliId] = useState<string | null>(null);
  const [simdi, setSimdi] = useState(new Date());

  // Kalan zaman çubuğunu dakikada bir güncelle
  useEffect(() => {
    const timer = setInterval(() => setSimdi(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const habits = useQuery(api.habits.getHabits, user ? { userId: user._id } : "skip");
  if (!user) return null;

  const seciliHabit: Habit | null = habits?.find((h) => h._id === seciliId) ?? habits?.[0] ?? null;

  const streak       = seciliHabit ? streakHesapla(seciliHabit.completedDates) : 0;
  const enUzunStreak = seciliHabit ? enUzunStreakHesapla(seciliHabit.completedDates) : 0;
  const ilerleme     = seciliHabit ? ilerlemeYuzde(seciliHabit) : 0;
  const aktivite     = seciliHabit ? sonNGunlukAktivite(seciliHabit, 14) : [];
  const zamanBilgisi = seciliHabit ? kalanZamanBilgisi(seciliHabit, simdi) : null;

  // Kalan zaman çubuğunun rengi
  const zamanBarRenk = (renk: string) =>
    renk === "done"    ? colors.gradients.success  :
    renk === "danger"  ? colors.gradients.danger   :
    renk === "warn"    ? colors.gradients.warning  :
                         colors.gradients.primary;
  const zamanYaziRenk = (renk: string) =>
    renk === "done"   ? colors.success  :
    renk === "danger" ? colors.danger   :
    renk === "warn"   ? colors.warning  :
                        colors.primary;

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

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>

          {/* Alışkanlık seçici */}
          {habits && habits.length > 0 && (
            <View>
              <Text style={s.sectionTitle}>Alışkanlık Seç</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.seciciRow}>
                {habits.map((h) => {
                  const aktif = (seciliHabit?._id ?? habits[0]?._id) === h._id;
                  return (
                    <TouchableOpacity key={h._id} onPress={() => setSeciliId(h._id)} activeOpacity={0.8}>
                      {aktif ? (
                        <LinearGradient colors={colors.gradients.primary} style={s.seciciChip}>
                          <Text style={[s.seciciChipText, { color: "#fff" }]}>{h.name}</Text>
                        </LinearGradient>
                      ) : (
                        <View style={[s.seciciChip, s.seciciChipPassive]}>
                          <Text style={[s.seciciChipText, { color: colors.textMuted }]}>{h.name}</Text>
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
              {/* ── Alışkanlık başlığı + kalan zaman çubuğu ── */}
              <LinearGradient colors={colors.gradients.surface} style={s.card}>
                <Text style={s.cardHabitName}>{seciliHabit.name}</Text>
                {seciliHabit.description ? (
                  <Text style={s.cardHabitDesc}>{seciliHabit.description}</Text>
                ) : null}

                {/* Kalan zaman progress bar */}
                {zamanBilgisi && (
                  <View style={s.zamanKutu}>
                    <View style={s.zamanBarBg}>
                      <LinearGradient
                        colors={zamanBarRenk(zamanBilgisi.renk)}
                        style={[s.zamanBarDolu, { width: `${zamanBilgisi.yuzde}%` as any }]}
                      />
                    </View>
                    <View style={s.zamanAltSatir}>
                      <Text style={[s.zamanMetni, { color: zamanYaziRenk(zamanBilgisi.renk) }]}>
                        {zamanBilgisi.kalanMetni}
                      </Text>
                      <Text style={s.zamanYuzde}>%{zamanBilgisi.yuzde}</Text>
                    </View>
                  </View>
                )}

                <View style={s.metaRow}>
                  <Ionicons name="flag-outline" size={14} color={colors.textMuted} />
                  <Text style={s.metaText}>
                    {seciliHabit.durationUnit === "gün"
                      ? `Hedef: ${seciliHabit.targetDays ?? "?"} gün`
                      : `Aralık: ${seciliHabit.intervalHours ?? 0}sa ${seciliHabit.intervalMinutes ?? 0}dk`}
                  </Text>
                  <Ionicons name="calendar-outline" size={14} color={colors.textMuted} style={{ marginLeft: 12 }} />
                  <Text style={s.metaText}>
                    {new Date(seciliHabit.startDate).toLocaleDateString("tr-TR")}
                  </Text>
                </View>
              </LinearGradient>

              {/* ── Genel İlerleme ── */}
              <LinearGradient colors={colors.gradients.surface} style={s.card}>
                <Text style={s.cardTitle}>Genel İlerleme</Text>
                <View style={s.progressBg}>
                  <LinearGradient
                    colors={colors.gradients.primary}
                    style={[s.progressFill, { width: `${ilerleme}%` as any }]}
                  />
                </View>
                <View style={s.progressLabelRow}>
                  <Text style={s.progressLabel}>%{ilerleme} tamamlandı</Text>
                  <Text style={s.progressLabel}>
                    {seciliHabit.completedDates.length} /{" "}
                    {seciliHabit.durationUnit === "gün" ? (seciliHabit.targetDays ?? "?") : "∞"}{" "}
                    {seciliHabit.durationUnit === "gün" ? "gün" : ""}
                  </Text>
                </View>
              </LinearGradient>

              {/* ── İstatistik kartları ── */}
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

              {/* ── Son 14 gün aktivite ── */}
              <LinearGradient colors={colors.gradients.surface} style={s.card}>
                <Text style={s.cardTitle}>Son 14 Gün</Text>
                <View style={s.aktiviteGrid}>
                  {aktivite.map((yapildi, i) => (
                    <View
                      key={i}
                      style={[s.aktiviteKutu, { backgroundColor: yapildi ? colors.primary : colors.border }]}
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

// ─── Stiller ─────────────────────────────────────────────────────────────────

const createStyles = (colors: any) =>
  StyleSheet.create({
    container:  { flex: 1 },
    safeArea:   { flex: 1 },
    header: {
      flexDirection: "row", alignItems: "center", gap: 14,
      paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16,
    },
    headerIcon: { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center" },
    headerTitle:    { fontSize: 24, fontWeight: "800", color: colors.text },
    headerSubtitle: { fontSize: 13, color: colors.textMuted },
    sectionTitle: {
      fontSize: 13, fontWeight: "700", color: colors.textMuted,
      textTransform: "uppercase", letterSpacing: 0.8,
      marginHorizontal: 20, marginBottom: 8,
    },
    seciciRow:        { paddingHorizontal: 20, gap: 8, marginBottom: 16 },
    seciciChip:       { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
    seciciChipPassive: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    seciciChipText:   { fontSize: 13, fontWeight: "600" },
    card: {
      marginHorizontal: 16, marginBottom: 12, borderRadius: 18,
      padding: 16, borderWidth: 1, borderColor: colors.border,
    },
    cardTitle: {
      fontSize: 14, fontWeight: "700", color: colors.textMuted,
      textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 12,
    },
    cardHabitName: { fontSize: 18, fontWeight: "700", color: colors.text, marginBottom: 4 },
    cardHabitDesc: { fontSize: 13, color: colors.textMuted, marginBottom: 8 },

    // ── Kalan zaman ──
    zamanKutu:    { marginVertical: 10 },
    zamanBarBg:   { height: 10, backgroundColor: colors.border, borderRadius: 5, overflow: "hidden" },
    zamanBarDolu: { height: 10, borderRadius: 5 },
    zamanAltSatir: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 5 },
    zamanMetni:   { fontSize: 12, fontWeight: "700" },
    zamanYuzde:   { fontSize: 11, color: colors.textMuted },

    metaRow:  { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
    metaText: { fontSize: 12, color: colors.textMuted },
    progressBg:  { height: 12, backgroundColor: colors.border, borderRadius: 6, overflow: "hidden", marginBottom: 8 },
    progressFill: { height: "100%", borderRadius: 6 },
    progressLabelRow: { flexDirection: "row", justifyContent: "space-between" },
    progressLabel:    { fontSize: 12, color: colors.textMuted, fontWeight: "600" },
    statsGrid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 16, gap: 10, marginBottom: 12 },
    statCard: {
      flex: 1, minWidth: "44%", borderRadius: 16, padding: 14,
      alignItems: "center", borderWidth: 1, borderColor: colors.border,
    },
    statIcon:  { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", marginBottom: 8 },
    statValue: { fontSize: 24, fontWeight: "800", color: colors.text },
    statLabel: { fontSize: 11, color: colors.textMuted, textAlign: "center", marginTop: 2 },
    aktiviteGrid:   { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10 },
    aktiviteKutu:   { width: 18, height: 18, borderRadius: 4 },
    aktiviteLegend: { flexDirection: "row", alignItems: "center", gap: 4 },
    legendText:     { fontSize: 11, color: colors.textMuted },
    bosContainer: { alignItems: "center", paddingVertical: 60 },
    bosIkon:  { width: 88, height: 88, borderRadius: 44, alignItems: "center", justifyContent: "center", marginBottom: 16 },
    bosText:  { fontSize: 18, fontWeight: "700", color: colors.text, marginBottom: 6 },
    bosAlt:   { fontSize: 13, color: colors.textMuted },
  });
