import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

// Wird nur vom Datenbank-Trigger aufgerufen (geheimer Header). Keine Schlüssel im Code:
// VAPID-Schlüssel liegen in kq_config (nur Service-Rolle), APNs-Schlüssel als Edge-Function-Secrets.
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
let cfg: Record<string, string> | null = null;
const ALLOWED = /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)\//;

async function config() {
  if (cfg) return cfg;
  const { data, error } = await sb.from("kq_config").select("key,value");
  if (error) throw error;
  cfg = Object.fromEntries((data ?? []).map((r: { key: string; value: string }) => [r.key, r.value]));
  webpush.setVapidDetails(cfg.vapid_subject, cfg.vapid_public, cfg.vapid_private);
  return cfg;
}

function safeEq(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

// ---------- APNs (native iOS-App) ----------
const b64url = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
let apnsJwt: { token: string; at: number } | null = null;
async function apnsToken(): Promise<string | null> {
  const key = Deno.env.get("APNS_KEY"), kid = Deno.env.get("APNS_KEY_ID"), team = Deno.env.get("APNS_TEAM_ID");
  if (!key || !kid || !team) return null;
  if (apnsJwt && Date.now() - apnsJwt.at < 40 * 60 * 1000) return apnsJwt.token;
  const pem = key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const ck = await crypto.subtle.importKey("pkcs8", der, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const head = b64url(new TextEncoder().encode(JSON.stringify({ alg: "ES256", kid })));
  const body = b64url(new TextEncoder().encode(JSON.stringify({ iss: team, iat: Math.floor(Date.now() / 1000) })));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, ck, new TextEncoder().encode(`${head}.${body}`));
  apnsJwt = { token: `${head}.${body}.${b64url(sig)}`, at: Date.now() };
  return apnsJwt.token;
}
async function sendApns(token: string, title: string, body: string, quest: string | null): Promise<number> {
  if (!/^[0-9a-f]{64,200}$/.test(token)) return 400;
  const jwt = await apnsToken();
  if (!jwt) { console.error("APNs secrets missing"); return 0; }
  const topic = Deno.env.get("APNS_BUNDLE_ID") ?? "com.mauricel99.kiezquests";
  const payload = JSON.stringify({ aps: { alert: { title, body }, sound: "default" }, quest });
  let status = 0;
  for (const host of ["api.push.apple.com", "api.sandbox.push.apple.com"]) {
    const r = await fetch(`https://${host}/3/device/${token}`, {
      method: "POST",
      headers: { authorization: `bearer ${jwt}`, "apns-topic": topic, "apns-push-type": "alert", "apns-priority": "10", "content-type": "application/json" },
      body: payload,
    });
    status = r.status;
    if (r.ok) return 200;
    const txt = await r.text();
    console.error("apns", host, r.status, txt);
    if (!txt.includes("BadDeviceToken")) break;
  }
  return status;
}

Deno.serve(async (req) => {
  try {
    const c = await config();
    if (req.method !== "POST" || !safeEq(req.headers.get("x-kq-hook") ?? "", c.hook)) {
      return new Response("forbidden", { status: 403 });
    }
    const { player, title, body, quest } = await req.json();
    const t = String(title ?? "").slice(0, 120), b = String(body ?? "").slice(0, 240);
    const { data: subs, error } = await sb.from("kq_push").select("id,endpoint,sub").eq("player_id", player).limit(5);
    if (error) throw error;
    const payload = JSON.stringify({ title: t, body: b, quest, url: quest ? `./?q=${quest}` : "./" });
    let sent = 0;
    for (const s of subs ?? []) {
      if (s.endpoint.startsWith("apns:")) {
        const st = await sendApns(s.endpoint.slice(5), t, b, quest ?? null);
        if (st === 200) sent++;
        else if (st === 410 || st === 400) await sb.from("kq_push").delete().eq("id", s.id);
        continue;
      }
      if (!ALLOWED.test(s.endpoint)) { await sb.from("kq_push").delete().eq("id", s.id); continue; }
      try {
        await webpush.sendNotification(s.sub, payload, { TTL: 60 * 60 * 12, urgency: "high" });
        sent++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) await sb.from("kq_push").delete().eq("id", s.id);
        console.error("push failed", code);
      }
    }
    return new Response(JSON.stringify({ sent }), { headers: { "Content-Type": "application/json" } });
  } catch (e) {
    console.error(e);
    return new Response("error", { status: 500 });
  }
});
