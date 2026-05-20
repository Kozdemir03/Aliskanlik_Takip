import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    name: v.string(),
    email: v.string(),
    password: v.string(),
  }).index("by_email", ["email"]),

  habits: defineTable({
    userId: v.id("users"),
    name: v.string(),
    description: v.optional(v.string()),
    penalty: v.optional(v.string()), // Ceza metni

    // Sadece "gün" veya "saat" — "ay" kaldırıldı
    durationUnit: v.union(v.literal("gün"), v.literal("saat"), v.literal("ay")),

    // Eski belgelerle uyumluluk için (migration tamamlanana kadar)
    targetDuration: v.optional(v.number()),

    // --- Gün modu ---
    targetDays: v.optional(v.number()),       // Kaç gün boyunca
    dailyTargetTime: v.optional(v.string()),   // "HH:MM" — günlük tamamlanma saati

    // --- Saat modu ---
    intervalHours: v.optional(v.number()),     // Kaç saatte bir
    intervalMinutes: v.optional(v.number()),   // Artı kaç dakika

    startDate: v.number(),
    completedDates: v.array(v.number()),
    isArchived: v.boolean(),
  }).index("by_user", ["userId"]),
});
