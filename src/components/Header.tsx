import React from "react";
import { View, Text } from "react-native";
import useTheme from "@/src/hooks/useTheme";
import { createHomeStyles } from "@/src/assets/styles/home.styles";

export default function Header() {
  const { colors } = useTheme();
  const styles = createHomeStyles(colors);

  const today = new Date();
  const gun = today.toLocaleDateString("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>Habit it 🎯</Text>
      <Text style={styles.headerSubtitle}>{gun}</Text>
    </View>
  );
}
