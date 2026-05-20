import React, { useEffect, useRef } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Doc } from "@/convex/_generated/dataModel";
import useTheme from "@/src/hooks/useTheme";

type Habit = Doc<"habits">;
const { width } = Dimensions.get("window");

interface Props {
  habit: Habit;
  onKapat: () => void;
}

export default function CezaModal({ habit, onKapat }: Props) {
  const { colors } = useTheme();
  const sallanma = useRef(new Animated.Value(0)).current;
  const yukariBas = useRef(new Animated.Value(60)).current;
  const soluk = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Giriş animasyonu
    Animated.parallel([
      Animated.spring(yukariBas, { toValue: 0, useNativeDriver: true, tension: 60, friction: 8 }),
      Animated.timing(soluk, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();

    // Uyarı ikonu sallanma
    Animated.loop(
      Animated.sequence([
        Animated.timing(sallanma, { toValue: 1, duration: 120, useNativeDriver: true }),
        Animated.timing(sallanma, { toValue: -1, duration: 120, useNativeDriver: true }),
        Animated.timing(sallanma, { toValue: 1, duration: 120, useNativeDriver: true }),
        Animated.timing(sallanma, { toValue: 0, duration: 120, useNativeDriver: true }),
        Animated.delay(2000),
      ])
    ).start();
  }, []);

  const sallanmaInterp = sallanma.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ["-8deg", "0deg", "8deg"],
  });

  const sureMetni = () => {
    if (habit.durationUnit === "gün") {
      return `Bugün ${habit.dailyTargetTime ?? "?"} saatine kadar tamamlanması gerekiyordu.`;
    } else {
      const s = habit.intervalHours ?? 0;
      const dk = habit.intervalMinutes ?? 0;
      return `Her ${s > 0 ? `${s} saat ` : ""}${dk > 0 ? `${dk} dakika` : ""}da bir tamamlanması gerekiyordu.`;
    }
  };

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent>
      {/* Karanlık arka plan */}
      <View style={styles.overlay}>
        <Animated.View style={[styles.kart, { opacity: soluk, transform: [{ translateY: yukariBas }] }]}>
          {/* Üst kırmızı bant */}
          <LinearGradient colors={["#ef4444", "#dc2626"]} style={styles.ustBant}>
            <Animated.View style={{ transform: [{ rotate: sallanmaInterp }] }}>
              <Ionicons name="warning" size={48} color="#fff" />
            </Animated.View>
          </LinearGradient>

          {/* İçerik */}
          <View style={[styles.icerik, { backgroundColor: colors.surface }]}>
            <Text style={[styles.baslik, { color: colors.text }]}>⛔ Ceza Zamanı!</Text>

            <Text style={[styles.alıskanlikAdi, { color: colors.primary }]}>
              {habit.name}
            </Text>

            <Text style={[styles.sureMetni, { color: colors.textMuted }]}>
              {sureMetni()}
            </Text>

            {/* Ceza kutusu */}
            <LinearGradient colors={["#fef2f2", "#fee2e2"]} style={styles.cezaKutusu}>
              <Ionicons name="fitness-outline" size={20} color="#ef4444" />
              <Text style={styles.cezaBaslik}>Cezanı uygula:</Text>
              <Text style={styles.cezaMetni}>{habit.penalty}</Text>
            </LinearGradient>

            <Text style={[styles.uyari, { color: colors.textMuted }]}>
              Cezanı çekmeden uygulamayı kullanamazsın.
            </Text>

            {/* Cezamı çektim butonu */}
            <TouchableOpacity onPress={onKapat} activeOpacity={0.85}>
              <LinearGradient colors={["#10b981", "#059669"]} style={styles.buton}>
                <Ionicons name="checkmark-circle" size={22} color="#fff" />
                <Text style={styles.butonMetni}>Cezamı Çektim ✓</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  kart: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 20,
  },
  ustBant: {
    paddingVertical: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  icerik: {
    padding: 24,
    gap: 12,
  },
  baslik: {
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
  },
  alıskanlikAdi: {
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center",
  },
  sureMetni: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },
  cezaKutusu: {
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "#fca5a5",
  },
  cezaBaslik: {
    fontSize: 12,
    fontWeight: "700",
    color: "#ef4444",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  cezaMetni: {
    fontSize: 16,
    fontWeight: "700",
    color: "#b91c1c",
    textAlign: "center",
  },
  uyari: {
    fontSize: 12,
    textAlign: "center",
    fontStyle: "italic",
  },
  buton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 16,
    paddingVertical: 16,
    marginTop: 4,
  },
  butonMetni: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "800",
  },
});
