import { StyleSheet } from "react-native";
import { ColorScheme } from "@/src/hooks/useTheme";

export const createAuthStyles = (colors: ColorScheme) =>
  StyleSheet.create({
    container: { flex: 1 },
    safeArea: {
      flex: 1,
      justifyContent: "center",
      paddingHorizontal: 28,
    },
    logoWrapper: {
      alignItems: "center",
      marginBottom: 36,
    },
    logoCircle: {
      width: 80,
      height: 80,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 16,
    },
    appName: {
      fontSize: 32,
      fontWeight: "800",
      color: colors.text,
      letterSpacing: -1,
    },
    appSlogan: {
      fontSize: 15,
      color: colors.textMuted,
      marginTop: 4,
    },
    card: {
      borderRadius: 24,
      padding: 24,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    cardTitle: {
      fontSize: 22,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 20,
    },
    inputGroup: {
      marginBottom: 14,
    },
    inputLabel: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.textMuted,
      marginBottom: 6,
    },
    input: {
      borderWidth: 1.5,
      borderRadius: 14,
      paddingHorizontal: 16,
      paddingVertical: 13,
      fontSize: 16,
      backgroundColor: colors.backgrounds.input,
      borderColor: colors.border,
      color: colors.text,
    },
    inputFocused: {
      borderColor: colors.primary,
    },
    submitButton: {
      borderRadius: 16,
      paddingVertical: 15,
      alignItems: "center",
      marginTop: 8,
    },
    submitButtonText: {
      color: "#fff",
      fontSize: 16,
      fontWeight: "700",
    },
    switchRow: {
      flexDirection: "row",
      justifyContent: "center",
      marginTop: 20,
      gap: 4,
    },
    switchText: {
      fontSize: 14,
      color: colors.textMuted,
    },
    switchLink: {
      fontSize: 14,
      fontWeight: "700",
      color: colors.primary,
    },
    errorText: {
      color: colors.danger,
      fontSize: 13,
      marginBottom: 10,
      textAlign: "center",
    },
  });
