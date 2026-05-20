import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Doc, Id } from "@/convex/_generated/dataModel";
import useTheme from "@/src/hooks/useTheme";
import useAuth from "@/src/hooks/useAuth";
import { createHomeStyles } from "@/src/assets/styles/home.styles";
import HabitEkleModal from "@/src/components/HabitEkleModal";
import EmptyState from "@/src/components/EmptyState";

type Habit = Doc<"habits">;

function bugunTamamlandi(habit: Habit): boolean {
  const bugun = new Date();
  bugun.setHours(0, 0, 0, 0);
  const bugunTs = bugun.getTime();
  return habit.completedDates.some((d) => {
    const t = new Date(d);
    t.setHours(0, 0, 0, 0);
    return t.getTime() === bugunTs;
  });
}

function ilerlemeHesapla(habit: Habit): number {
  const gunler = habit.durationUnit === "saat"
    ? habit.targetDuration / 24
    : habit.durationUnit === "ay"
    ? habit.targetDuration * 30
    : habit.targetDuration;
  return Math.min(100, Math.round((habit.completedDates.length / gunler) * 100));
}

export default function LiistelerEkrani() {
  const { colors } = useTheme();
  const s = createHomeStyles(colors);
  const { user } = useAuth();
  const [modalAcik, setModalAcik] = useState(false);

  const habits = useQuery(
    api.habits.getHabits,
    user ? { userId: user._id } : "skip"
  );
  const toggleCheckIn = useMutation(api.habits.toggleTodayCheckIn);
  const habitSil = useMutation(api.habits.deleteHabit);

  if (!user) return null;
  const yukleniyor = habits === undefined;

  const handleToggle = async (id: Id<"habits">) => {
    try {
      await toggleCheckIn({ id });
    } catch (e) {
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
          onPress: () => habitSil({ id }),
        },
      ]
    );
  };

  const renderHabit = ({ item }: { item: Habit }) => {
    const tamamlandi = bugunTamamlandi(item);
    const ilerleme = ilerlemeHesapla(item);
    const baslangicTarihi = new Date(item.startDate).toLocaleDateString("tr-TR");

    return (
      <View style={s.habitItemWrapper}>
        <LinearGradient colors={colors.gradients.surface} style={s.habitItem}>
          {/* Checkbox */}
          <TouchableOpacity
            style={s.habitCheckbox}
            onPress={() => handleToggle(item._id)}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={tamamlandi ? colors.gradients.success : colors.gradients.muted}
              style={[
                s.checkboxInner,
                { borderColor: tamamlandi ? "transparent" : colors.border },
              ]}
            >
              {tamamlandi && <Ionicons name="checkmark" size={16} color="#fff" />}
            </LinearGradient>
          </TouchableOpacity>

          {/* İçerik */}
          <View style={s.habitContent}>
            <Text style={[s.habitName, tamamlandi && s.habitNameDone]}>
              {item.name}
            </Text>
            {item.description ? (
              <Text style={s.habitMeta} numberOfLines={1}>
                {item.description}
              </Text>
            ) : null}
            <Text style={s.habitMeta}>
              🎯 {item.targetDuration} {item.durationUnit}  •  📅 {baslangicTarihi}
            </Text>
            {/* Progress bar */}
            <View style={s.progressBarBg}>
              <LinearGradient
                colors={colors.gradients.primary}
                style={[s.progressBarFill, { width: `${ilerleme}%` }]}
              />
            </View>
            <Text style={s.habitProgress}>
              {item.completedDates.length} gün tamamlandı  •  %{ilerleme}
            </Text>
          </View>

          {/* Silme butonu */}
          <TouchableOpacity
            onPress={() => handleSil(item._id, item.name)}
            style={s.actionButton}
          >
            <LinearGradient colors={colors.gradients.danger} style={s.actionButton}>
              <Ionicons name="trash-outline" size={14} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    );
  };

  const bugunTamamlananSayi = habits?.filter(bugunTamamlandi).length ?? 0;
  const toplamSayi = habits?.length ?? 0;

  return (
    <LinearGradient colors={colors.gradients.background} style={s.container}>
      <StatusBar barStyle={colors.statusBarStyle} />
      <SafeAreaView style={s.safeArea}>
        {/* Header */}
        <View style={s.header}>
          <Text style={s.headerTitle}>Merhaba, {user.name} 👋</Text>
          <Text style={s.headerSubtitle}>
            {toplamSayi > 0
              ? `${bugunTamamlananSayi}/${toplamSayi} alışkanlık bugün tamamlandı`
              : "İlk alışkanlığını eklemek için + butonuna bas"}
          </Text>
        </View>

        {/* Liste */}
        {yukleniyor ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="hourglass-outline" size={40} color={colors.textMuted} />
          </View>
        ) : (
          <FlatList
            data={habits}
            renderItem={renderHabit}
            keyExtractor={(item) => item._id}
            style={s.habitList}
            contentContainerStyle={s.habitListContent}
            ListEmptyComponent={EmptyState}
            showsVerticalScrollIndicator={false}
          />
        )}

        {/* FAB */}
        <TouchableOpacity onPress={() => setModalAcik(true)} activeOpacity={0.85}>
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
