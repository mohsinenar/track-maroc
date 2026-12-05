import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";

export const register = internalMutation({
  args: { email: v.string(), token: v.string() },
  handler: async (ctx, { email, token }) => {
    const normalized = email.trim().toLowerCase();
    const existing = await ctx.db
      .query("deviceTokens")
      .withIndex("by_token", (q) => q.eq("token", token))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, { email: normalized, updatedAt: Date.now() });
    } else {
      await ctx.db.insert("deviceTokens", { token, email: normalized, updatedAt: Date.now() });
    }
  },
});

export const unregister = internalMutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const existing = await ctx.db
      .query("deviceTokens")
      .withIndex("by_token", (q) => q.eq("token", token))
      .unique();
    if (existing) await ctx.db.delete(existing._id);
  },
});

export const removeMany = internalMutation({
  args: { tokens: v.array(v.string()) },
  handler: async (ctx, { tokens }) => {
    for (const token of tokens) {
      const row = await ctx.db
        .query("deviceTokens")
        .withIndex("by_token", (q) => q.eq("token", token))
        .unique();
      if (row) await ctx.db.delete(row._id);
    }
  },
});

export const byEmail = internalQuery({
  args: { email: v.string() },
  handler: async (ctx, { email }) => {
    const rows = await ctx.db
      .query("deviceTokens")
      .withIndex("by_email", (q) => q.eq("email", email.trim().toLowerCase()))
      .collect();
    return rows.map((r) => r.token);
  },
});
