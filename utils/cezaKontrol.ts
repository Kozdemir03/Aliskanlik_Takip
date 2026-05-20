import { Doc } from "@/convex/_generated/dataModel";

type Habit = Doc<"habits">;

/**
 * Bir alışkanlık için ceza tetiklenip tetiklenmediğini kontrol eder.
 * Ceza metni yoksa asla tetiklenmez.
 */
export function cezaAktifMi(habit: Habit): boolean {
  if (!habit.penalty?.trim()) return false;

  const bugunStr = new Date().toDateString();

  // Eklendiği gün ceza yok (grace day)
  if (new Date(habit.startDate).toDateString() === bugunStr) return false;

  if (habit.durationUnit === "gün") {
    if (!habit.dailyTargetTime) return false;

    const now = new Date();
    const [hedefSaat, hedefDakika] = habit.dailyTargetTime.split(":").map(Number);
    const simdiDakika = now.getHours() * 60 + now.getMinutes();
    const hedefDakikaToplam = hedefSaat * 60 + hedefDakika;

    // Hedef saat henüz gelmedi
    if (simdiDakika < hedefDakikaToplam) return false;

    // Bugün tamamlandı mı?
    const bugunTamamlandi = habit.completedDates.some(
      (d) => new Date(d).toDateString() === bugunStr
    );
    return !bugunTamamlandi;
  } else {
    // saat modu — ilk tikten önce ceza yok (sadece startDate'ten itibaren sayılır)
    const toplamDakika =
      (habit.intervalHours ?? 0) * 60 + (habit.intervalMinutes ?? 0);
    if (toplamDakika <= 0) return false;

    // Hiç tiklenmediyse startDate'ten say, ama eklenme günündeyse ceza verme
    const sonTikMs =
      habit.completedDates.length > 0
        ? Math.max(...habit.completedDates)
        : habit.startDate;

    return Date.now() - sonTikMs > toplamDakika * 60 * 1000;
  }
}

/**
 * Ceza kapatma anahtarı — günlük benzersiz key
 */
export function cezaKapatmaAnahtari(habitId: string): string {
  return `ceza_kapatildi_${habitId}_${new Date().toDateString()}`;
}

/**
 * Süreyi okunabilir stringe çevirir
 */
export function sureMetni(habit: Habit): string {
  if (habit.durationUnit === "gün") {
    const sure = habit.dailyTargetTime ?? "?";
    const gun = habit.targetDays ?? "?";
    return `Her gün ${sure}'e kadar • ${gun} gün`;
  } else {
    const s = habit.intervalHours ?? 0;
    const dk = habit.intervalMinutes ?? 0;
    if (s === 0) return `Her ${dk} dakikada bir`;
    if (dk === 0) return `Her ${s} saatte bir`;
    return `Her ${s} saat ${dk} dakikada bir`;
  }
}

/**
 * İlerleme yüzdesi (gün modu için)
 */
export function ilerlemeYuzde(habit: Habit): number {
  const hedef = habit.targetDays ?? 0;
  if (hedef <= 0) return 0;
  return Math.min(100, Math.round((habit.completedDates.length / hedef) * 100));
}

/**
 * Saat modunda son tikten bu yana geçen süre yüzdesi
 */
export function saatModuYuzdesi(habit: Habit): number {
  const toplamDakika =
    (habit.intervalHours ?? 0) * 60 + (habit.intervalMinutes ?? 0);
  if (toplamDakika <= 0) return 0;

  const sonTikMs =
    habit.completedDates.length > 0
      ? Math.max(...habit.completedDates)
      : habit.startDate;

  const gecenDakika = (Date.now() - sonTikMs) / 60000;
  return Math.min(100, Math.round((gecenDakika / toplamDakika) * 100));
}
