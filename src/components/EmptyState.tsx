import React from "react";
import { View, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import useTheme from "@/src/hooks/useTheme";
import { createHomeStyles } from "@/src/assets/styles/home.styles";

export default function EmptyState() {
  const { colors } = useTheme();
  const styles = createHomeStyles(colors);

  return (
    <View style={styles.emptyContainer}>
      <LinearGradient colors={colors.gradients.empty} style={styles.emptyIconWrapper}>
        <Ionicons name="sparkles-outline" size={36} color={colors.primary} />
      </LinearGradient>
      <Text style={styles.emptyTitle}>Henüz alışkanlık yok</Text>
      <Text style={styles.emptySubtitle}>
        Yeni bir alışkanlık eklemek için + butonuna bas
      </Text>
    </View>
  );
}
