import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  StyleSheet,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import useTheme from "@/src/hooks/useTheme";

type BirimTipi = "gün" | "ay" | "saat";

interface Props {
  visible: boolean;
  onKapat: () => void;
  userId: Id<"users">;
}

const BIRIMLER: { label: string; value: BirimTipi; icon: string }[] = [
  { label: "Gün", value: "gün", icon: "sunny-outline" },
  { label: "Ay", value: "ay", icon: "calendar-outline" },
  { label: "Saat", value: "saat", icon: "time-outline" },
];

export default function HabitEkleModal({ visible, onKapat, userId }: Props) {
  const { colors } = useTheme();
  const s = createStyles(colors);

  const [ad, setAd] = useState("");
  const [aciklama, setAciklama] = useState("");
  const [sure, setSure] = useState("30");
  const [birim, setBirim] = useState<BirimTipi>("gün");
  const [yukleniyor, setYukleniyor] = useState(false);

  const habitEkle = useMutation(api.habits.addHabit);

  const resetForm = () => {
    setAd("");
    setAciklama("");
    setSure("30");
    setBirim("gün");
  };

  const handleEkle = async () => {
    if (!ad.trim()) {
      Alert.alert("Uyarı", "Alışkanlık adı gereklidir.");
      return;
    }
    const sureNum = parseInt(sure, 10);
    if (!sureNum || sureNum <= 0) {
      Alert.alert("Uyarı", "Geçerli bir süre girin.");
      return;
    }

    setYukleniyor(true);
    try {
      await habitEkle({
        userId,
        name: ad.trim(),
        description: aciklama.trim() || undefined,
        targetDuration: sureNum,
        durationUnit: birim,
      });
      resetForm();
      onKapat();
    } catch (e: any) {
      Alert.alert("Hata", e?.message ?? "Alışkanlık eklenemedi.");
    } finally {
      setYukleniyor(false);
    }
  };

  const handleKapat = () => {
    resetForm();
    onKapat();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleKapat}
    >
      <View style={s.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={s.kavWrapper}
        >
          <View style={[s.sheet, { backgroundColor: colors.backgrounds.modal }]}>
            {/* Üst çubuk */}
            <View style={s.handle} />

            {/* Başlık */}
            <View style={s.header}>
              <LinearGradient colors={colors.gradients.primary} style={s.headerIcon}>
                <Ionicons name="add" size={22} color="#fff" />
              </LinearGradient>
              <Text style={s.title}>Yeni Alışkanlık</Text>
              <TouchableOpacity onPress={handleKapat} style={s.closeBtn}>
                <Ionicons name="close" size={22} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Alışkanlık Adı */}
              <View style={s.group}>
                <Text style={s.label}>Alışkanlık Adı *</Text>
                <TextInput
                  style={s.input}
                  placeholder="Örn: Her gün egzersiz yap"
                  placeholderTextColor={colors.textMuted}
                  value={ad}
                  onChangeText={setAd}
                  maxLength={60}
                />
              </View>

              {/* Açıklama */}
              <View style={s.group}>
                <Text style={s.label}>Açıklama (opsiyonel)</Text>
                <TextInput
                  style={[s.input, s.inputMulti]}
                  placeholder="Neden yapmak istiyorsun?"
                  placeholderTextColor={colors.textMuted}
                  value={aciklama}
                  onChangeText={setAciklama}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>

              {/* Hedef Süre */}
              <View style={s.group}>
                <Text style={s.label}>Hedefe Ulaşma Süresi</Text>
                <View style={s.sureRow}>
                  <TextInput
                    style={[s.input, s.sureInput]}
                    value={sure}
                    onChangeText={(t) => setSure(t.replace(/[^0-9]/g, ""))}
                    keyboardType="numeric"
                    maxLength={4}
                  />
                  <Text style={s.sureSeparator}> </Text>
                  {/* Birim seçimi */}
                  <View style={s.birimRow}>
                    {BIRIMLER.map((b) => (
                      <TouchableOpacity
                        key={b.value}
                        onPress={() => setBirim(b.value)}
                        activeOpacity={0.8}
                        style={s.birimBtnWrapper}
                      >
                        {birim === b.value ? (
                          <LinearGradient
                            colors={colors.gradients.primary}
                            style={s.birimBtn}
                          >
                            <Ionicons name={b.icon as any} size={16} color="#fff" />
                            <Text style={[s.birimText, { color: "#fff" }]}>{b.label}</Text>
                          </LinearGradient>
                        ) : (
                          <View style={[s.birimBtn, s.birimBtnPassive]}>
                            <Ionicons name={b.icon as any} size={16} color={colors.textMuted} />
                            <Text style={[s.birimText, { color: colors.textMuted }]}>{b.label}</Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <Text style={s.surePreview}>
                  Hedef: {sure || "0"} {birim} boyunca bu alışkanlığı sürdür
                </Text>
              </View>

              {/* Ekle butonu */}
              <TouchableOpacity onPress={handleEkle} disabled={yukleniyor} activeOpacity={0.85}>
                <LinearGradient colors={colors.gradients.primary} style={s.ekleBtn}>
                  <Ionicons name="checkmark-circle" size={20} color="#fff" />
                  <Text style={s.ekleBtnText}>
                    {yukleniyor ? "Ekleniyor..." : "Alışkanlık Ekle"}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const createStyles = (colors: any) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "flex-end",
    },
    kavWrapper: {
      justifyContent: "flex-end",
    },
    sheet: {
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      paddingHorizontal: 20,
      paddingBottom: 36,
      paddingTop: 12,
      maxHeight: "90%",
    },
    handle: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
      alignSelf: "center",
      marginBottom: 16,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 20,
    },
    headerIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    title: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.text,
      flex: 1,
    },
    closeBtn: {
      padding: 4,
    },
    group: {
      marginBottom: 16,
    },
    label: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.textMuted,
      marginBottom: 6,
    },
    input: {
      borderWidth: 1.5,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 15,
      backgroundColor: colors.backgrounds.input,
      borderColor: colors.border,
      color: colors.text,
    },
    inputMulti: {
      minHeight: 80,
      paddingTop: 12,
    },
    sureRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    sureInput: {
      width: 72,
      textAlign: "center",
      fontSize: 18,
      fontWeight: "700",
    },
    sureSeparator: { width: 4 },
    birimRow: {
      flex: 1,
      flexDirection: "row",
      gap: 6,
    },
    birimBtnWrapper: { flex: 1 },
    birimBtn: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 4,
      paddingVertical: 10,
      borderRadius: 12,
    },
    birimBtnPassive: {
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.backgrounds.input,
    },
    birimText: {
      fontSize: 13,
      fontWeight: "600",
    },
    surePreview: {
      marginTop: 8,
      fontSize: 12,
      color: colors.primary,
      fontWeight: "500",
    },
    ekleBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      borderRadius: 16,
      paddingVertical: 16,
      marginTop: 8,
    },
    ekleBtnText: {
      color: "#fff",
      fontSize: 16,
      fontWeight: "700",
    },
  });
