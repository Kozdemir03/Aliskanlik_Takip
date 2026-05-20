import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Doc, Id } from "@/convex/_generated/dataModel";
import useTheme from "@/src/hooks/useTheme";
import {
  sureMetni,
  ilerlemeYuzde,
  saatModuYuzdesi,
  cezaAktifMi,
} from "@/src/utils/cezaKontrol";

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
      {/* Sol: Tikle butonu */}
      <TouchableOpacity
        style={s.checkbox}
        onPress={() => onTikle(habit._id)}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={tamamlandi ? colors.gradients.success : colors.gradients.muted}
          style={[s.checkboxIc, { borderColor: tamamlandi ? "transparent" : colors.border }]}
        >
          {tamamlandi ? (
            <Ionicons name="checkmark" size={16} color="#fff" />
          ) : (
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: "transparent" }} />
          )}
        </LinearGradient>
      </TouchableOpacity>

      {/* Orta: Bilgiler */}
      <View style={s.icerik}>
        {/* İsim + ceza uyarısı */}
        <View style={s.satir}>
          <Text
            style={[s.ad, { color: colors.text }, tamamlandi && { textDecorationLine: "line-through", opacity: 0.5 }]}
            numberOfLines={1}
          >
            {habit.name}
          </Text>
          {cezaVar && (
            <View style={s.cezaBadge}>
              <Ionicons name="warning" size={11} color="#ef4444" />
              <Text style={s.cezaBadgeText}>CEZA</Text>
            </View>
          )}
        </View>

        {/* Süre bilgisi */}
        <Text style={[s.meta, { color: colors.textMuted }]} numberOfLines={1}>
          {sureMetni(habit)}
        </Text>

        {/* Ceza metni (varsa küçük göster) */}
        {habit.penalty && (
          <Text style={[s.cezaMetni, { color: cezaVar ? "#ef4444" : colors.textMuted }]} numberOfLines={1}>
            {cezaVar ? "⛔ " : "💪 "}{habit.penalty}
          </Text>
        )}

        {/* Progress bar */}
        <View style={[s.progressBg, { backgroundColor: colors.border }]}>
          <LinearGradient
            colors={progressRenk}
            style={[s.progressDolu, { width: `${ilerleme}%` as any }]}
          />
        </View>

        {/* Alt bilgi */}
        <Text style={[s.progress, { color: colors.textMuted }]}>
          {habit.durationUnit === "gün"
            ? `${habit.completedDates.length}/${habit.targetDays ?? "?"} gün • %${ilerleme}`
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

const s = StyleSheet.create({
  kart: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: "transparent",
  },
  kartCeza: {
    borderColor: "#fca5a5",
    backgroundColor: "#fff5f5",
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
    minWidth: 0, // overflow fix
  },
  satir: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  ad: {
    fontSize: 15,
    fontWeight: "700",
    flex: 1,
  },
  cezaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: "#fee2e2",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    flexShrink: 0,
  },
  cezaBadgeText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#ef4444",
    letterSpacing: 0.5,
  },
  meta: {
    fontSize: 12,
    fontWeight: "500",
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
  },
  progressDolu: {
    height: 5,
    borderRadius: 99,
  },
  progress: {
    fontSize: 11,
    fontWeight: "500",
  },
  silBtn: {
    padding: 8,
    marginLeft: 6,
    flexShrink: 0,
  },
});
