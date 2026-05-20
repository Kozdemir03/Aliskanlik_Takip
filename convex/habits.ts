import { mutation, query } from "./_generated/server";
import { ConvexError, v } from "convex/values";

// Eski 'targetDuration' alanını tüm belgelerden temizler (bir kez çalıştır)
export const eskiAlanlariTemizle = mutation({
  args: {},
  handler: async (ctx) => {
    const hepsi = await ctx.db.query("habits").collect();
    let sayac = 0;
    for (const h of hepsi) {
      // @ts-ignore — eski alan varsa sil
      if (h.targetDuration !== undefined) {
        await ctx.db.patch(h._id, { targetDuration: undefined });
        sayac++;
      }
    }
    return `${sayac} belge güncellendi.`;
  },
});

// Kullanıcının aktif alışkanlıklarını getir
export const getHabits = query({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    return await ctx.db
      .query("habits")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("isArchived"), false))
      .order("desc")
      .collect();
  },
});

// Tek alışkanlığı getir
export const getHabit = query({
  args: { id: v.id("habits") },
  handler: async (ctx, { id }) => {
    return await ctx.db.get(id);
  },
});

// Yeni alışkanlık ekle
export const addHabit = mutation({
  args: {
    userId: v.id("users"),
    name: v.string(),
    description: v.optional(v.string()),
    penalty: v.optional(v.string()),
    durationUnit: v.union(v.literal("gün"), v.literal("saat")),
    // Gün modu
    targetDays: v.optional(v.number()),
    dailyTargetTime: v.optional(v.string()),
    // Saat modu
    intervalHours: v.optional(v.number()),
    intervalMinutes: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("habits", {
      userId: args.userId,
      name: args.name,
      description: args.description,
      penalty: args.penalty,
      durationUnit: args.durationUnit,
      targetDays: args.targetDays,
      dailyTargetTime: args.dailyTargetTime,
      intervalHours: args.intervalHours,
      intervalMinutes: args.intervalMinutes,
      startDate: Date.now(),
      completedDates: [],
      isArchived: false,
    });
  },
});

// Bugünkü check-in toggle
export const toggleTodayCheckIn = mutation({
  args: { id: v.id("habits") },
  handler: async (ctx, { id }) => {
    const habit = await ctx.db.get(id);
    if (!habit) throw new ConvexError("Alışkanlık bulunamadı");

    const bugun = new Date();
    bugun.setHours(0, 0, 0, 0);
    const bugunTs = bugun.getTime();

    const zatenYapildi = habit.completedDates.some((d) => {
      const t = new Date(d);
      t.setHours(0, 0, 0, 0);
      return t.getTime() === bugunTs;
    });

    const yeniTarihler = zatenYapildi
      ? habit.completedDates.filter((d) => {
          const t = new Date(d);
          t.setHours(0, 0, 0, 0);
          return t.getTime() !== bugunTs;
        })
      : [...habit.completedDates, Date.now()];

    await ctx.db.patch(id, { completedDates: yeniTarihler });
  },
});

// Saat modu için tam timestamp ile check-in ekle
export const addCheckIn = mutation({
  args: { id: v.id("habits") },
  handler: async (ctx, { id }) => {
    const habit = await ctx.db.get(id);
    if (!habit) throw new ConvexError("Alışkanlık bulunamadı");
    await ctx.db.patch(id, {
      completedDates: [...habit.completedDates, Date.now()],
    });
  },
});

// Alışkanlığı arşivle (soft delete)
export const archiveHabit = mutation({
  args: { id: v.id("habits") },
  handler: async (ctx, { id }) => {
    await ctx.db.patch(id, { isArchived: true });
  },
});

// Alışkanlığı tamamen sil
export const deleteHabit = mutation({
  args: { id: v.id("habits") },
  handler: async (ctx, { id }) => {
    await ctx.db.delete(id);
  },
});
