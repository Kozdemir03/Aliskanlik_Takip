import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Doc, Id } from "@/convex/_generated/dataModel";
import useTheme from "@/hooks/useTheme";
import { ColorScheme } from "@/hooks/useTheme";
import {
  sureMetni,
  ilerlemeYuzde,
  saatModuYuzdesi,
  cezaAktifMi,
} from "@/utils/cezaKontrol";

type Habit = Doc<"habits">;

interface Props {
  habit: Habit;
  onTikle: (id: Id<"habits">) => void;
  onSil: (id: Id<"habits">, ad: string) => void;
}

function bugunTamamlandi(habit: Habit): boolean {
  const bugunStr = new Date().toDateString();
  return habit.completedDates.some((d) => new Date(d).toDateString() === bugunStr);
}

export default function HabitKart({ habit, onTikle, onSil }: Props) {
  const { colors } = useTheme();
  const s = createStyles(colors);

  const tamamlandi = bugunTamamlandi(habit);
  const cezaVar = cezaAktifMi(habit);

  const ilerleme =
    habit.durationUnit === "gün"
      ? ilerlemeYuzde(habit)
      : saatModuYuzdesi(habit);

  const progressRenk = cezaVar
    ? colors.gradients.danger
    : tamamlandi
    ? colors.gradients.success
    : colors.gradients.primary;

  return (
    <View style={[s.kart, cezaVar && s.kartCeza]}>
      {/* Sol: Tikle butonu — gün modunda tiklendikten sonra devre dışı */}
      <TouchableOpacity
        style={s.checkbox}
        onPress={() => onTikle(habit._id)}
        activeOpacity={habit.durationUnit === "gün" && tamamlandi ? 1 : 0.7}
        disabled={habit.durationUnit === "gün" && tamamlandi}
      >
        <LinearGradient
          colors={tamamlandi ? colors.gradients.success : colors.gradients.muted}
          style={[s.checkboxIc, { borderColor: tamamlandi ? "transparent" : colors.border }]}
        >
          {tamamlandi && <Ionicons name="checkmark" size={16} color="#fff" />}
        </LinearGradient>
      </TouchableOpacity>

      {/* Orta: Bilgiler */}
      <View style={s.icerik}>
        {/* İsim + ceza badge */}
        <View style={s.satir}>
          <Text
            style={[
              s.ad,
              tamamlandi && { textDecorationLine: "line-through", opacity: 0.45 },
            ]}
            numberOfLines={1}
          >
            {habit.name}
          </Text>
          {cezaVar && (
            <View style={s.cezaBadge}>
              <Ionicons name="warning" size={10} color="#ef4444" />
              <Text style={s.cezaBadgeText}>CEZA</Text>
            </View>
          )}
        </View>

        {/* Süre bilgisi */}
        <Text style={s.meta} numberOfLines={1}>
          {sureMetni(habit)}
        </Text>

        {/* Ceza metni */}
        {habit.penalty ? (
          <Text
            style={[s.cezaMetni, { color: cezaVar ? colors.danger : colors.textMuted }]}
            numberOfLines={1}
          >
            {cezaVar ? "⛔ " : "💪 "}{habit.penalty}
          </Text>
        ) : null}

        {/* Progress bar */}
        <View style={s.progressBg}>
          <LinearGradient
            colors={progressRenk}
            style={[s.progressDolu, { width: `${ilerleme}%` as any }]}
          />
        </View>

        {/* Alt bilgi */}
        <Text style={s.progress}>
          {habit.durationUnit === "gün"
            ? `${habit.completedDates.length} / ${habit.targetDays ?? "?"} gün • %${ilerleme}`
            : `%${ilerleme} doldu`}
        </Text>
      </View>

      {/* Sağ: Sil butonu */}
      <TouchableOpacity
        onPress={() => onSil(habit._id, habit.name)}
        style={s.silBtn}
        activeOpacity={0.7}
      >
        <Ionicons name="trash-outline" size={16} color={colors.danger} />
      </TouchableOpacity>
    </View>
  );
}

// Stiller tema renklerine göre dinamik oluşturulur
const createStyles = (colors: ColorScheme) =>
  StyleSheet.create({
    kart: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 12,
      marginBottom: 10,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
      elevation: 3,
      borderWidth: 1,
      borderColor: colors.border,
    },
    kartCeza: {
      borderColor: colors.danger,
      backgroundColor: colors.surface,
    },
    checkbox: {
      marginRight: 12,
      flexShrink: 0,
    },
    checkboxIc: {
      width: 30,
      height: 30,
      borderRadius: 9,
      borderWidth: 2,
      alignItems: "center",
      justifyContent: "center",
    },
    icerik: {
      flex: 1,
      gap: 3,
      minWidth: 0,
    },
    satir: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    ad: {
      fontSize: 15,
      fontWeight: "700",
      color: colors.text,
      flex: 1,
    },
    cezaBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
      backgroundColor: colors.danger + "22",
      borderRadius: 6,
      paddingHorizontal: 6,
      paddingVertical: 2,
      flexShrink: 0,
    },
    cezaBadgeText: {
      fontSize: 9,
      fontWeight: "800",
      color: colors.danger,
      letterSpacing: 0.5,
    },
    meta: {
      fontSize: 12,
      fontWeight: "500",
      color: colors.textMuted,
    },
    cezaMetni: {
      fontSize: 11,
      fontWeight: "600",
      fontStyle: "italic",
    },
    progressBg: {
      height: 5,
      borderRadius: 99,
      overflow: "hidden",
      marginTop: 4,
      backgroundColor: colors.border,
    },
    progressDolu: {
      height: 5,
      borderRadius: 99,
    },
    progress: {
      fontSize: 11,
      fontWeight: "500",
      color: colors.textMuted,
    },
    silBtn: {
      padding: 8,
      marginLeft: 6,
      flexShrink: 0,
    },
  });
