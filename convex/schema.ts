import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Kullanıcılar tablosu
  users: defineTable({
    name: v.string(),
    email: v.string(),
    password: v.string(),
  }).index("by_email", ["email"]),

  // Alışkanlıklar tablosu
  habits: defineTable({
    userId: v.id("users"),
    name: v.string(),
    description: v.optional(v.string()),
    targetDuration: v.number(),
    durationUnit: v.union(v.literal("gün"), v.literal("ay"), v.literal("saat")),
    startDate: v.number(),
    completedDates: v.array(v.number()),
    isArchived: v.boolean(),
  }).index("by_user", ["userId"]),
});
