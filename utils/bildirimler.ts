import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BILDIRIM_IDS_KEY = "habit_bildirim_ids";

// Bildirim işleyicisini kur
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function kayitliIdleriGetir(): Promise<Record<string, string>> {
  const stored = await AsyncStorage.getItem(BILDIRIM_IDS_KEY);
  return stored ? JSON.parse(stored) : {};
}

async function idKaydet(habitId: string, notifId: string) {
  const ids = await kayitliIdleriGetir();
  ids[habitId] = notifId;
  await AsyncStorage.setItem(BILDIRIM_IDS_KEY, JSON.stringify(ids));
}

// İzin iste
export async function bildirimIzniIste(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

// Alışkanlığa ait bekleyen bildirimi iptal et
export async function bildirimIptal(habitId: string) {
  const ids = await kayitliIdleriGetir();
  if (ids[habitId]) {
    try {
      await Notifications.cancelScheduledNotificationAsync(ids[habitId]);
    } catch {}
    delete ids[habitId];
    await AsyncStorage.setItem(BILDIRIM_IDS_KEY, JSON.stringify(ids));
  }
}

/**
 * Tikleme sonrası iletilmiş bildirimleri temizle.
 * Böylece "geç tikleme" durumunda ceza bildirimi bildirim merkezinde kalmaz.
 */
export async function iletilmisbildirimleriTemizle() {
  try {
    await Notifications.dismissAllNotificationsAsync();
  } catch {}
}

/**
 * Gün modu: hedef saatte ceza bildirimi planla.
 * Hedef saat bugün için zaten geçtiyse yarına planla — anında tetiklenmeyi engeller.
 * Tikleme tamamlandığında da bu fonksiyon çağrılmalı (yarına yeniden planlar).
 */
export async function gunBildirimiPlanla(habit: {
  _id: string;
  name: string;
  penalty?: string;
  dailyTargetTime?: string;
}) {
  await bildirimIptal(habit._id);
  if (!habit.dailyTargetTime) return;

  const [saat, dakika] = habit.dailyTargetTime.split(":").map(Number);

  // Sonraki tetikleme zamanını hesapla
  const hedef = new Date();
  hedef.setHours(saat, dakika, 0, 0);

  // Hedef saat bugün için geçtiyse yarına planla
  if (hedef.getTime() <= Date.now()) {
    hedef.setDate(hedef.getDate() + 1);
  }

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: `⏰ ${habit.name}`,
      body: habit.penalty
        ? `Tamamlamayı unuttun! Ceza bekliyor: ${habit.penalty}`
        : `${habit.name} alışkanlığını bugün tamamladın mı?`,
      sound: true,
    },
    trigger: { date: hedef } as any,
  });

  await idKaydet(habit._id, id);
}

/**
 * Saat modu: aralık kadar ileride tek seferlik ceza bildirimi planla.
 * Her tikte yeniden çağrılmalı — süre tıklandıktan itibaren yeniden başlar.
 */
export async function saatBildirimiPlanla(habit: {
  _id: string;
  name: string;
  penalty?: string;
  intervalHours?: number;
  intervalMinutes?: number;
}) {
  // Önce iletilmiş bildirimleri temizle (geç tikleme senaryosu)
  await iletilmisbildirimleriTemizle();
  await bildirimIptal(habit._id);

  const toplamSaniye =
    ((habit.intervalHours ?? 0) * 60 + (habit.intervalMinutes ?? 0)) * 60;
  if (toplamSaniye <= 0) return;

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: `⏰ ${habit.name}`,
      body: habit.penalty
        ? `Süre doldu! Ceza bekliyor: ${habit.penalty}`
        : `${habit.name} için süren doldu!`,
      sound: true,
    },
    trigger: {
      seconds: toplamSaniye,
      repeats: false,
    } as any,
  });

  await idKaydet(habit._id, id);
}
