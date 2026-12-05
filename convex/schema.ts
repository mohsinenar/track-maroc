import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // One row per FCM device token. A token belongs to exactly one email;
  // re-registering a token under another email moves it.
  deviceTokens: defineTable({
    token: v.string(),
    email: v.string(), // always lowercased
    updatedAt: v.number(),
  })
    .index("by_token", ["token"])
    .index("by_email", ["email"]),
});
