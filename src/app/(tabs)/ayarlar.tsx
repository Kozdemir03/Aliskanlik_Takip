import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import useTheme from "@/src/hooks/useTheme";
import useAuth from "@/src/hooks/useAuth";

export default function AyarlarEkrani() {
  const { colors, isDarkMode, toggleDarkMode } = useTheme();
  const { user, logout } = useAuth();
  const router = useRouter();
  const s = createStyles(colors);

  const handleCikis = () => {
    Alert.alert("Çıkış Yap", "Hesabından çıkmak istediğine emin misin?", [
      { text: "İptal", style: "cancel" },
      {
        text: "Çıkış Yap",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/giris");
        },
      },
    ]);
  };

  return (
    <LinearGradient colors={colors.gradients.background} style={s.container}>
      <StatusBar barStyle={colors.statusBarStyle} />
      <SafeAreaView style={s.safeArea}>
        {/* Header */}
        <View style={s.header}>
          <LinearGradient colors={colors.gradients.primary} style={s.headerIcon}>
            <Ionicons name="settings" size={24} color="#fff" />
          </LinearGradient>
          <Text style={s.headerTitle}>Ayarlar</Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Profil kartı */}
          {user && (
            <LinearGradient colors={colors.gradients.surface} style={s.profileCard}>
              <LinearGradient colors={colors.gradients.accent} style={s.avatar}>
                <Text style={s.avatarText}>
                  {user.name.charAt(0).toUpperCase()}
                </Text>
              </LinearGradient>
              <View style={s.profileInfo}>
                <Text style={s.profileName}>{user.name}</Text>
                <Text style={s.profileEmail}>{user.email}</Text>
              </View>
            </LinearGradient>
          )}

          {/* Tercihler */}
          <Text style={s.sectionTitle}>Tercihler</Text>
          <LinearGradient colors={colors.gradients.surface} style={s.settingsGroup}>
            <TouchableOpacity
              style={s.settingsRow}
              onPress={toggleDarkMode}
              activeOpacity={0.7}
            >
              <View style={s.settingsLeft}>
                <LinearGradient
                  colors={isDarkMode ? colors.gradients.primary : colors.gradients.muted}
                  style={s.settingsIcon}
                >
                  <Ionicons
                    name={isDarkMode ? "moon" : "sunny"}
                    size={18}
                    color="#fff"
                  />
                </LinearGradient>
                <Text style={s.settingsLabel}>Karanlık Mod</Text>
              </View>
              <View style={[s.toggle, isDarkMode && s.toggleActive]}>
                <View style={[s.toggleDot, isDarkMode && s.toggleDotActive]} />
              </View>
            </TouchableOpacity>
          </LinearGradient>

          {/* Uygulama hakkında */}
          <Text style={s.sectionTitle}>Uygulama</Text>
          <LinearGradient colors={colors.gradients.surface} style={s.settingsGroup}>
            <View style={s.settingsRow}>
              <View style={s.settingsLeft}>
                <LinearGradient colors={colors.gradients.success} style={s.settingsIcon}>
                  <Ionicons name="leaf" size={18} color="#fff" />
                </LinearGradient>
                <Text style={s.settingsLabel}>Habit It</Text>
              </View>
              <Text style={s.settingsValue}>v1.0.0</Text>
            </View>
            <View style={[s.settingsRow, s.settingsRowLast]}>
              <View style={s.settingsLeft}>
                <LinearGradient colors={colors.gradients.warning} style={s.settingsIcon}>
                  <Ionicons name="code-slash" size={18} color="#fff" />
                </LinearGradient>
                <Text style={s.settingsLabel}>Convex Backend</Text>
              </View>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
            </View>
          </LinearGradient>

          {/* Çıkış butonu */}
          <TouchableOpacity onPress={handleCikis} activeOpacity={0.85} style={{ marginHorizontal: 16, marginTop: 8 }}>
            <LinearGradient colors={colors.gradients.danger} style={s.logoutBtn}>
              <Ionicons name="log-out-outline" size={20} color="#fff" />
              <Text style={s.logoutText}>Çıkış Yap</Text>
            </LinearGradient>
          </TouchableOpacity>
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
    profileCard: {
      marginHorizontal: 16,
      marginBottom: 20,
      borderRadius: 18,
      padding: 16,
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    avatar: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: {
      fontSize: 24,
      fontWeight: "800",
      color: "#fff",
    },
    profileInfo: { flex: 1 },
    profileName: {
      fontSize: 17,
      fontWeight: "700",
      color: colors.text,
    },
    profileEmail: {
      fontSize: 13,
      color: colors.textMuted,
      marginTop: 2,
    },
    sectionTitle: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.textMuted,
      textTransform: "uppercase",
      letterSpacing: 1,
      marginHorizontal: 20,
      marginBottom: 8,
    },
    settingsGroup: {
      marginHorizontal: 16,
      marginBottom: 20,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    settingsRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    settingsRowLast: {
      borderBottomWidth: 0,
    },
    settingsLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    settingsIcon: {
      width: 34,
      height: 34,
      borderRadius: 9,
      alignItems: "center",
      justifyContent: "center",
    },
    settingsLabel: {
      fontSize: 15,
      fontWeight: "500",
      color: colors.text,
    },
    settingsValue: {
      fontSize: 14,
      color: colors.textMuted,
    },
    toggle: {
      width: 44,
      height: 26,
      borderRadius: 13,
      backgroundColor: colors.border,
      justifyContent: "center",
      paddingHorizontal: 3,
    },
    toggleActive: {
      backgroundColor: colors.primary,
    },
    toggleDot: {
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: "#fff",
    },
    toggleDotActive: {
      alignSelf: "flex-end",
    },
    logoutBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      borderRadius: 16,
      paddingVertical: 15,
    },
    logoutText: {
      color: "#fff",
      fontSize: 16,
      fontWeight: "700",
    },
  });
