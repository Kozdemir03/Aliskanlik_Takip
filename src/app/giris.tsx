import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import useTheme from "@/src/hooks/useTheme";
import useAuth from "@/src/hooks/useAuth";
import { createAuthStyles } from "@/src/assets/styles/auth.styles";

export default function GirisEkrani() {
  const { colors } = useTheme();
  const styles = createAuthStyles(colors);
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [sifre, setSifre] = useState("");
  const [hata, setHata] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const [sifreGoster, setSifreGoster] = useState(false);

  const girisYap = useMutation(api.users.girisYap);

  const handleGiris = async () => {
    setHata("");
    if (!email.trim() || !sifre.trim()) {
      setHata("E-posta ve şifre gereklidir.");
      return;
    }
    setYukleniyor(true);
    try {
      const kullanici = await girisYap({ email: email.trim(), password: sifre });
      await login({
        _id: kullanici._id,
        name: kullanici.name,
        email: kullanici.email,
      });
      router.replace("/(tabs)");
    } catch (e: any) {
      setHata(e?.data ?? e?.message ?? "Giriş yapılamadı.");
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <LinearGradient colors={colors.gradients.background} style={styles.container}>
      <StatusBar barStyle={colors.statusBarStyle} />
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: 28 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Logo */}
            <View style={styles.logoWrapper}>
              <LinearGradient colors={colors.gradients.primary} style={styles.logoCircle}>
                <Ionicons name="leaf" size={38} color="#fff" />
              </LinearGradient>
              <Text style={styles.appName}>Habit It</Text>
              <Text style={styles.appSlogan}>Alışkanlıklarını takip et</Text>
            </View>

            {/* Kart */}
            <LinearGradient colors={colors.gradients.surface} style={styles.card}>
              <Text style={styles.cardTitle}>Giriş Yap</Text>

              {hata ? <Text style={styles.errorText}>{hata}</Text> : null}

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>E-posta</Text>
                <TextInput
                  style={styles.input}
                  placeholder="ornek@email.com"
                  placeholderTextColor={colors.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Şifre</Text>
                <View style={{ position: "relative" }}>
                  <TextInput
                    style={[styles.input, { paddingRight: 48 }]}
                    placeholder="••••••••"
                    placeholderTextColor={colors.textMuted}
                    value={sifre}
                    onChangeText={setSifre}
                    secureTextEntry={!sifreGoster}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    onPress={() => setSifreGoster(!sifreGoster)}
                    style={{ position: "absolute", right: 14, top: 14 }}
                  >
                    <Ionicons
                      name={sifreGoster ? "eye-off-outline" : "eye-outline"}
                      size={22}
                      color={colors.textMuted}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity onPress={handleGiris} disabled={yukleniyor} activeOpacity={0.85}>
                <LinearGradient colors={colors.gradients.primary} style={styles.submitButton}>
                  <Text style={styles.submitButtonText}>
                    {yukleniyor ? "Giriş yapılıyor..." : "Giriş Yap"}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </LinearGradient>

            {/* Alt link */}
            <View style={styles.switchRow}>
              <Text style={styles.switchText}>Hesabın yok mu?</Text>
              <TouchableOpacity onPress={() => router.push("/kayit")}>
                <Text style={styles.switchLink}>Kayıt Ol</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}
