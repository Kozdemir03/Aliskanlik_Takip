import { mutation, query } from "./_generated/server";
import { ConvexError, v } from "convex/values";

// Kullanıcının alışkanlıklarını getir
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
    targetDuration: v.number(),
    durationUnit: v.union(v.literal("gün"), v.literal("ay"), v.literal("saat")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("habits", {
      userId: args.userId,
      name: args.name,
      description: args.description,
      targetDuration: args.targetDuration,
      durationUnit: args.durationUnit,
      startDate: Date.now(),
      completedDates: [],
      isArchived: false,
    });
  },
});

// Bugünkü check-in toggle (tamamlandı / tamamlanmadı)
export const toggleTodayCheckIn = mutation({
  args: { id: v.id("habits") },
  handler: async (ctx, { id }) => {
    const habit = await ctx.db.get(id);
    if (!habit) throw new ConvexError("Alışkanlık bulunamadı");

    const bugun = new Date();
    bugun.setHours(0, 0, 0, 0);
    const bugunTs = bugun.getTime();

    const zatenYapildi = habit.completedDates.some((d) => {
      const tarih = new Date(d);
      tarih.setHours(0, 0, 0, 0);
      return tarih.getTime() === bugunTs;
    });

    const yeniTarihler = zatenYapildi
      ? habit.completedDates.filter((d) => {
          const tarih = new Date(d);
          tarih.setHours(0, 0, 0, 0);
          return tarih.getTime() !== bugunTs;
        })
      : [...habit.completedDates, Date.now()];

    await ctx.db.patch(id, { completedDates: yeniTarihler });
  },
});

// Alışkanlığı güncelle
export const updateHabit = mutation({
  args: {
    id: v.id("habits"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    targetDuration: v.optional(v.number()),
    durationUnit: v.optional(
      v.union(v.literal("gün"), v.literal("ay"), v.literal("saat"))
    ),
  },
  handler: async (ctx, { id, ...updates }) => {
    await ctx.db.patch(id, updates);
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
