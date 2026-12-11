"use node";

import { v } from "convex/values";
import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";

function messaging() {
  if (getApps().length === 0) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT env var is not set");
    initializeApp({ credential: cert(JSON.parse(raw)) });
  }
  return getMessaging();
}

// Same rules as the legacy PHP parseMessage()
function parseMessage(body: Record<string, any>): string {
  if (body.message) return String(body.message);
  if (body.overspeed_speed !== undefined && body.speed !== undefined) {
    return `Excès de vitesse détecté : ${body.speed} km/h`;
  }
  return "Aucun message disponible";
}

function str(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "boolean") return value ? "1" : ""; // matches PHP (string) cast
  return String(value);
}

// Flatten one level like the PHP version: { user: { email } } -> { user_email }
function flattenData(body: Record<string, any>): Record<string, string> {
  const data: Record<string, string> = {};
  for (const [key, value] of Object.entries(body)) {
    if (value !== null && typeof value === "object") {
      for (const [subKey, subValue] of Object.entries(value)) {
        if (subValue === null || typeof subValue !== "object") {
          data[`${key}_${subKey}`] = str(subValue);
        }
      }
    } else {
      data[key] = str(value);
    }
  }
  return data;
}

const DEAD_TOKEN_CODES = new Set([
  "messaging/registration-token-not-registered",
  "messaging/invalid-registration-token",
  "messaging/invalid-argument",
]);

export const sendForWebhook = internalAction({
  args: { email: v.string(), body: v.any() },
  handler: async (ctx, { email, body }) => {
    const tokens: string[] = await ctx.runQuery(internal.tokens.byEmail, { email });
    if (tokens.length === 0) {
      console.log(`No tokens for ${email}`);
      return;
    }

    const response = await messaging().sendEachForMulticast({
      tokens,
      notification: {
        title: str(body.device_name) || "Device",
        body: parseMessage(body),
      },
      data: flattenData(body),
      // iOS plays no sound unless the APNs payload asks for one.
      apns: { payload: { aps: { sound: "default" } } },
    });

    const dead: string[] = [];
    response.responses.forEach((r, i) => {
      if (!r.success) {
        console.warn(`FCM failed for token ${tokens[i].slice(0, 12)}…: ${r.error?.code}`);
        if (r.error && DEAD_TOKEN_CODES.has(r.error.code)) dead.push(tokens[i]);
      }
    });
    if (dead.length > 0) await ctx.runMutation(internal.tokens.removeMany, { tokens: dead });

    console.log(`Sent to ${email}: ${response.successCount} ok, ${response.failureCount} failed`);
  },
});
