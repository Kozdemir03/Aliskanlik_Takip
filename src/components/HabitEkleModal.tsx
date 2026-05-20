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
import { gunBildirimiPlanla, saatBildirimiPlanla } from "@/src/utils/bildirimler";

type BirimTipi = "gün" | "saat";

interface Props {
  visible: boolean;
  onKapat: () => void;
  userId: Id<"users">;
}

// Sayı picker: +/- butonlarıyla
function SayiPicker({
  label,
  value,
  onChange,
  min = 0,
  max = 99,
  suffix = "",
  colors,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
  colors: any;
}) {
  return (
    <View style={{ alignItems: "center", flex: 1 }}>
      <Text style={{ fontSize: 11, color: colors.textMuted, marginBottom: 4, fontWeight: "600" }}>
        {label}
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <TouchableOpacity
          onPress={() => onChange(Math.max(min, value - 1))}
          style={[pickerBtn, { backgroundColor: colors.border }]}
        >
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>−</Text>
        </TouchableOpacity>
        <View style={[pickerVal, { backgroundColor: colors.backgrounds.input, borderColor: colors.border }]}>
          <Text style={{ fontSize: 22, fontWeight: "800", color: colors.primary }}>
            {value.toString().padStart(2, "0")}
          </Text>
          {suffix ? (
            <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: -2 }}>{suffix}</Text>
          ) : null}
        </View>
        <TouchableOpacity
          onPress={() => onChange(Math.min(max, value + 1))}
          style={[pickerBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700" }}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const pickerBtn: any = {
  width: 36,
  height: 36,
  borderRadius: 10,
  alignItems: "center",
  justifyContent: "center",
};
const pickerVal: any = {
  width: 58,
  height: 52,
  borderRadius: 12,
  borderWidth: 1.5,
  alignItems: "center",
  justifyContent: "center",
};

export default function HabitEkleModal({ visible, onKapat, userId }: Props) {
  const { colors } = useTheme();
  const s = createStyles(colors);

  const [ad, setAd] = useState("");
  const [aciklama, setAciklama] = useState("");
  const [ceza, setCeza] = useState("");
  const [birim, setBirim] = useState<BirimTipi>("gün");

  // Gün modu
  const [hedefSaat, setHedefSaat] = useState(22);
  const [hedefDakika, setHedefDakika] = useState(0);
  const [gunSayisi, setGunSayisi] = useState(30);

  // Saat modu
  const [aralikSaat, setAralikSaat] = useState(1);
  const [aralikDakika, setAralikDakika] = useState(0);

  const [yukleniyor, setYukleniyor] = useState(false);

  const habitEkle = useMutation(api.habits.addHabit);

  const resetForm = () => {
    setAd(""); setAciklama(""); setCeza("");
    setBirim("gün");
    setHedefSaat(22); setHedefDakika(0); setGunSayisi(30);
    setAralikSaat(1); setAralikDakika(0);
  };

  const handleEkle = async () => {
    if (!ad.trim()) {
      Alert.alert("Uyarı", "Alışkanlık adı gereklidir.");
      return;
    }
    if (birim === "gün" && gunSayisi <= 0) {
      Alert.alert("Uyarı", "Gün sayısı 0'dan büyük olmalıdır.");
      return;
    }
    if (birim === "saat" && aralikSaat === 0 && aralikDakika === 0) {
      Alert.alert("Uyarı", "Süre en az 1 dakika olmalıdır.");
      return;
    }

    setYukleniyor(true);
    try {
      const dailyTime =
        birim === "gün"
          ? `${hedefSaat.toString().padStart(2, "0")}:${hedefDakika.toString().padStart(2, "0")}`
          : undefined;

      const habitId = await habitEkle({
        userId,
        name: ad.trim(),
        description: aciklama.trim() || undefined,
        penalty: ceza.trim() || undefined,
        durationUnit: birim,
        targetDays: birim === "gün" ? gunSayisi : undefined,
        dailyTargetTime: dailyTime,
        intervalHours: birim === "saat" ? aralikSaat : undefined,
        intervalMinutes: birim === "saat" ? aralikDakika : undefined,
      });

      // Bildirim planla
      const habitObj = {
        _id: habitId as string,
        name: ad.trim(),
        penalty: ceza.trim() || undefined,
        dailyTargetTime: dailyTime,
        intervalHours: aralikSaat,
        intervalMinutes: aralikDakika,
      };
      if (birim === "gün") await gunBildirimiPlanla(habitObj);
      else await saatBildirimiPlanla(habitObj);

      resetForm();
      onKapat();
    } catch (e: any) {
      Alert.alert("Hata", e?.message ?? "Alışkanlık eklenemedi.");
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={() => { resetForm(); onKapat(); }}>
      <View style={s.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={s.kavWrapper}>
          <View style={[s.sheet, { backgroundColor: colors.backgrounds.modal }]}>
            <View style={s.handle} />

            {/* Başlık */}
            <View style={s.header}>
              <LinearGradient colors={colors.gradients.primary} style={s.headerIcon}>
                <Ionicons name="add" size={22} color="#fff" />
              </LinearGradient>
              <Text style={s.title}>Yeni Alışkanlık</Text>
              <TouchableOpacity onPress={() => { resetForm(); onKapat(); }} style={s.closeBtn}>
                <Ionicons name="close" size={22} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

              {/* Ad */}
              <View style={s.group}>
                <Text style={s.label}>Alışkanlık Adı *</Text>
                <TextInput
                  style={s.input}
                  placeholder="Örn: Her gün 30 dk spor yap"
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
                  numberOfLines={2}
                  textAlignVertical="top"
                />
              </View>

              {/* Ceza */}
              <View style={s.group}>
                <Text style={s.label}>
                  <Ionicons name="warning-outline" size={13} /> Ceza (tamamlanmazsa ne olur?)
                </Text>
                <TextInput
                  style={s.input}
                  placeholder="Örn: 50 şınav çek, 1 saat telefon yok"
                  placeholderTextColor={colors.textMuted}
                  value={ceza}
                  onChangeText={setCeza}
                  maxLength={100}
                />
                {ceza.trim() ? (
                  <Text style={{ fontSize: 11, color: colors.warning, marginTop: 4 }}>
                    ⚠️ Süre geçerse uygulama kilitlenecek
                  </Text>
                ) : null}
              </View>

              {/* Tür seçimi */}
              <View style={s.group}>
                <Text style={s.label}>Tekrar Türü</Text>
                <View style={s.turRow}>
                  {(["gün", "saat"] as BirimTipi[]).map((t) => (
                    <TouchableOpacity key={t} onPress={() => setBirim(t)} style={{ flex: 1 }} activeOpacity={0.8}>
                      {birim === t ? (
                        <LinearGradient colors={colors.gradients.primary} style={s.turBtn}>
                          <Ionicons
                            name={t === "gün" ? "sunny-outline" : "time-outline"}
                            size={18}
                            color="#fff"
                          />
                          <Text style={[s.turText, { color: "#fff" }]}>
                            {t === "gün" ? "Günlük" : "Saat Bazlı"}
                          </Text>
                        </LinearGradient>
                      ) : (
                        <View style={[s.turBtn, s.turBtnPassive]}>
                          <Ionicons
                            name={t === "gün" ? "sunny-outline" : "time-outline"}
                            size={18}
                            color={colors.textMuted}
                          />
                          <Text style={[s.turText, { color: colors.textMuted }]}>
                            {t === "gün" ? "Günlük" : "Saat Bazlı"}
                          </Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* ──────── GÜN MODU ──────── */}
              {birim === "gün" && (
                <>
                  <View style={s.group}>
                    <Text style={s.label}>
                      <Ionicons name="alarm-outline" size={13} /> Günlük Tamamlanma Saati
                    </Text>
                    <Text style={s.labelAlt}>Bu saatten önce tiklenmezse ceza devreye girer</Text>
                    <View style={s.pickerRow}>
                      <SayiPicker
                        label="SAAT"
                        value={hedefSaat}
                        onChange={setHedefSaat}
                        min={0}
                        max={23}
                        suffix="sa"
                        colors={colors}
                      />
                      <Text style={[s.kolon, { color: colors.primary }]}>:</Text>
                      <SayiPicker
                        label="DAKİKA"
                        value={hedefDakika}
                        onChange={setHedefDakika}
                        min={0}
                        max={59}
                        suffix="dk"
                        colors={colors}
                      />
                    </View>
                    <View style={s.previewBox}>
                      <Ionicons name="time-outline" size={14} color={colors.primary} />
                      <Text style={s.previewText}>
                        Her gün saat{" "}
                        <Text style={{ fontWeight: "800", color: colors.primary }}>
                          {hedefSaat.toString().padStart(2, "0")}:{hedefDakika.toString().padStart(2, "0")}
                        </Text>
                        'e kadar tamamlanmalı
                      </Text>
                    </View>
                  </View>

                  <View style={s.group}>
                    <Text style={s.label}>
                      <Ionicons name="calendar-outline" size={13} /> Kaç Gün Boyunca?
                    </Text>
                    <View style={s.pickerRow}>
                      <SayiPicker
                        label="GÜN SAYISI"
                        value={gunSayisi}
                        onChange={setGunSayisi}
                        min={1}
                        max={365}
                        suffix="gün"
                        colors={colors}
                      />
                    </View>
                  </View>
                </>
              )}

              {/* ──────── SAAT MODU ──────── */}
              {birim === "saat" && (
                <View style={s.group}>
                  <Text style={s.label}>
                    <Ionicons name="timer-outline" size={13} /> Ne Kadar Sürede Bir?
                  </Text>
                  <Text style={s.labelAlt}>Bu süre geçmeden tiklenmezse ceza devreye girer</Text>
                  <View style={s.pickerRow}>
                    <SayiPicker
                      label="SAAT"
                      value={aralikSaat}
                      onChange={setAralikSaat}
                      min={0}
                      max={23}
                      suffix="sa"
                      colors={colors}
                    />
                    <Text style={[s.kolon, { color: colors.primary }]}>:</Text>
                    <SayiPicker
                      label="DAKİKA"
                      value={aralikDakika}
                      onChange={(v) => setAralikDakika(v)}
                      min={0}
                      max={59}
                      suffix="dk"
                      colors={colors}
                    />
                  </View>
                  {(aralikSaat > 0 || aralikDakika > 0) && (
                    <View style={s.previewBox}>
                      <Ionicons name="repeat-outline" size={14} color={colors.primary} />
                      <Text style={s.previewText}>
                        Her{" "}
                        {aralikSaat > 0 && (
                          <Text style={{ fontWeight: "800", color: colors.primary }}>
                            {aralikSaat} saat{" "}
                          </Text>
                        )}
                        {aralikDakika > 0 && (
                          <Text style={{ fontWeight: "800", color: colors.primary }}>
                            {aralikDakika} dakika{" "}
                          </Text>
                        )}
                        içinde tamamlanmalı
                      </Text>
                    </View>
                  )}
                </View>
              )}

              {/* Ekle butonu */}
              <TouchableOpacity onPress={handleEkle} disabled={yukleniyor} activeOpacity={0.85} style={{ marginBottom: 8 }}>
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
      backgroundColor: "rgba(0,0,0,0.55)",
      justifyContent: "flex-end",
    },
    kavWrapper: { justifyContent: "flex-end" },
    sheet: {
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      paddingHorizontal: 20,
      paddingBottom: 40,
      paddingTop: 12,
      maxHeight: "92%",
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
    closeBtn: { padding: 4 },
    group: { marginBottom: 18 },
    label: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.textMuted,
      marginBottom: 4,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    labelAlt: {
      fontSize: 11,
      color: colors.textMuted,
      marginBottom: 10,
      fontStyle: "italic",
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
      minHeight: 72,
      paddingTop: 12,
    },
    turRow: {
      flexDirection: "row",
      gap: 10,
    },
    turBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingVertical: 12,
      borderRadius: 14,
    },
    turBtnPassive: {
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.backgrounds.input,
    },
    turText: {
      fontSize: 14,
      fontWeight: "700",
    },
    pickerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingVertical: 8,
    },
    kolon: {
      fontSize: 28,
      fontWeight: "900",
      marginTop: -8,
    },
    previewBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 10,
      backgroundColor: colors.bg,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    previewText: {
      fontSize: 12,
      color: colors.textMuted,
      flex: 1,
    },
    ekleBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      borderRadius: 16,
      paddingVertical: 16,
      marginTop: 4,
    },
    ekleBtnText: {
      color: "#fff",
      fontSize: 16,
      fontWeight: "700",
    },
  });
