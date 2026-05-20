import { mutation, query } from "./_generated/server";
import { ConvexError, v } from "convex/values";

// Basit hash fonksiyonu (üretim için bcrypt kullanın)
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return hash.toString(36);
}

// Kayıt ol
export const kayitOl = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    // Email zaten var mı?
    const mevcutKullanici = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email.toLowerCase()))
      .first();

    if (mevcutKullanici) {
      throw new ConvexError("Bu e-posta zaten kayıtlı.");
    }

    const userId = await ctx.db.insert("users", {
      name: args.name,
      email: args.email.toLowerCase(),
      password: simpleHash(args.password),
    });

    return userId;
  },
});

// Giriş yap
export const girisYap = mutation({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const kullanici = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email.toLowerCase()))
      .first();

    if (!kullanici) {
      throw new ConvexError("E-posta veya şifre hatalı.");
    }

    if (kullanici.password !== simpleHash(args.password)) {
      throw new ConvexError("E-posta veya şifre hatalı.");
    }

    return {
      _id: kullanici._id,
      name: kullanici.name,
      email: kullanici.email,
    };
  },
});

// Kullanıcıyı ID ile getir
export const kullaniciyiGetir = query({
  args: { id: v.id("users") },
  handler: async (ctx, { id }) => {
    const kullanici = await ctx.db.get(id);
    if (!kullanici) return null;
    return {
      _id: kullanici._id,
      name: kullanici.name,
      email: kullanici.email,
    };
  },
});
