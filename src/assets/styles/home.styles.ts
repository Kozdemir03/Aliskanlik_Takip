import { StyleSheet } from "react-native";
import { ColorScheme } from "@/src/hooks/useTheme";

export const createHomeStyles = (colors: ColorScheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    safeArea: {
      flex: 1,
    },
    // Header
    header: {
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 12,
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: "800",
      color: colors.text,
      letterSpacing: -0.5,
    },
    headerSubtitle: {
      fontSize: 14,
      color: colors.textMuted,
      marginTop: 2,
    },
    // Stats card
    statsCard: {
      marginHorizontal: 16,
      marginBottom: 12,
      borderRadius: 18,
      padding: 16,
      borderWidth: 1.5,
      borderColor: colors.border,
      overflow: "hidden",
    },
    statsTitle: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.textMuted,
      textTransform: "uppercase",
      letterSpacing: 1,
      marginBottom: 12,
    },
    statsRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: 8,
    },
    statItem: {
      flex: 1,
      alignItems: "center",
      borderRadius: 12,
      padding: 10,
      backgroundColor: colors.bg,
    },
    statValue: {
      fontSize: 22,
      fontWeight: "800",
      color: colors.primary,
    },
    statLabel: {
      fontSize: 11,
      color: colors.textMuted,
      marginTop: 2,
      textAlign: "center",
    },
    statsHabitName: {
      fontSize: 15,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 10,
    },
    progressBarBg: {
      height: 8,
      backgroundColor: colors.border,
      borderRadius: 99,
      marginBottom: 12,
      overflow: "hidden",
    },
    progressBarFill: {
      height: 8,
      borderRadius: 99,
    },
    noStatsText: {
      fontSize: 14,
      color: colors.textMuted,
      textAlign: "center",
      paddingVertical: 8,
    },
    // Habit list
    habitList: {
      flex: 1,
      paddingHorizontal: 16,
    },
    habitListContent: {
      paddingBottom: 100,
      gap: 10,
    },
    // Habit item
    habitItemWrapper: {
      borderRadius: 16,
      overflow: "hidden",
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3,
    },
    habitItem: {
      flexDirection: "row",
      alignItems: "center",
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
    },
    habitCheckbox: {
      marginRight: 12,
    },
    checkboxInner: {
      width: 28,
      height: 28,
      borderRadius: 8,
      borderWidth: 2,
      alignItems: "center",
      justifyContent: "center",
    },
    habitContent: {
      flex: 1,
    },
    habitName: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.text,
    },
    habitNameDone: {
      textDecorationLine: "line-through",
      color: colors.textMuted,
      opacity: 0.6,
    },
    habitMeta: {
      fontSize: 12,
      color: colors.textMuted,
      marginTop: 2,
    },
    habitProgress: {
      fontSize: 12,
      color: colors.primary,
      fontWeight: "600",
      marginTop: 2,
    },
    habitActions: {
      flexDirection: "row",
      gap: 6,
    },
    actionButton: {
      width: 32,
      height: 32,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
    },
    // FAB
    fab: {
      position: "absolute",
      bottom: 24,
      alignSelf: "center",
      width: 60,
      height: 60,
      borderRadius: 30,
      alignItems: "center",
      justifyContent: "center",
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 8,
    },
    // Empty state
    emptyContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 60,
    },
    emptyIconWrapper: {
      width: 80,
      height: 80,
      borderRadius: 40,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 16,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 8,
    },
    emptySubtitle: {
      fontSize: 14,
      color: colors.textMuted,
      textAlign: "center",
      maxWidth: 240,
    },
  });
