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

// Alışkanlığa ait bildirimi iptal et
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

// Gün modu: her gün hedef saatte bildirim planla
export async function gunBildirimiPlanla(habit: {
  _id: string;
  name: string;
  penalty?: string;
  dailyTargetTime?: string;
}) {
  await bildirimIptal(habit._id);
  if (!habit.dailyTargetTime) return;

  const [saat, dakika] = habit.dailyTargetTime.split(":").map(Number);

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: `⏰ ${habit.name}`,
      body: habit.penalty
        ? `Tamamlamayı unuttun! Ceza bekliyor: ${habit.penalty}`
        : `${habit.name} alışkanlığını bugün tamamladın mı?`,
      sound: true,
    },
    trigger: {
      hour: saat,
      minute: dakika,
      repeats: true,
    } as any,
  });

  await idKaydet(habit._id, id);
}

// Saat modu: belirli bir süre sonra tek seferlik bildirim planla
export async function saatBildirimiPlanla(habit: {
  _id: string;
  name: string;
  penalty?: string;
  intervalHours?: number;
  intervalMinutes?: number;
}) {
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
