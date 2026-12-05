import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

// NOTE: these endpoints are intentionally unauthenticated (same as the legacy
// PHP server). Add a shared secret / user_api_hash check here to harden them.

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
  });

const preflight = httpAction(async () =>
  new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    },
  }),
);

async function readJson(request: Request): Promise<Record<string, any> | null> {
  try {
    const body = await request.json();
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

const http = httpRouter();

http.route({
  path: "/register",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await readJson(request);
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const token = typeof body?.token === "string" ? body.token.trim() : "";
    if (!email || !token) return json({ error: "email and token are required" }, 400);
    await ctx.runMutation(internal.tokens.register, { email, token });
    return json({ success: true });
  }),
});

http.route({
  path: "/unregister",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await readJson(request);
    const token = typeof body?.token === "string" ? body.token.trim() : "";
    if (!token) return json({ error: "token is required" }, 400);
    await ctx.runMutation(internal.tokens.unregister, { token });
    return json({ success: true });
  }),
});

http.route({ path: "/register", method: "OPTIONS", handler: preflight });
http.route({ path: "/unregister", method: "OPTIONS", handler: preflight });

// GPS server webhook (replaces email_tokens.php?action=trigger)
http.route({
  path: "/webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await readJson(request);
    if (!body) return json({ error: "Invalid JSON body" }, 400);
    const email = typeof body.user?.email === "string" ? body.user.email.trim().toLowerCase() : "";
    if (!email) return json({ error: "email not found in body" }, 400);
    await ctx.scheduler.runAfter(0, internal.push.sendForWebhook, { email, body });
    return json({ success: true, queued: true });
  }),
});

export default http;
