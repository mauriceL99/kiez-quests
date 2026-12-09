import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
let cfg: Record<string, string> | null = null;

async function config() {
  if (cfg) return cfg;
  const { data, error } = await sb.from("kq_config").select("key,value");
  if (error) throw error;
  cfg = Object.fromEntries((data ?? []).map((r: { key: string; value: string }) => [r.key, r.value]));
  webpush.setVapidDetails(cfg.vapid_subject, cfg.vapid_public, cfg.vapid_private);
  return cfg;
}

Deno.serve(async (req) => {
  try {
    const c = await config();
    if (req.method !== "POST" || req.headers.get("x-kq-hook") !== c.hook) {
      return new Response("forbidden", { status: 403 });
    }
    const { player, title, body, quest } = await req.json();
    const { data: subs, error } = await sb.from("kq_push").select("id,sub").eq("player_id", player);
    if (error) throw error;
    const payload = JSON.stringify({ title, body, quest, url: quest ? `./?q=${quest}` : "./" });
    let sent = 0;
    for (const s of subs ?? []) {
      try {
        await webpush.sendNotification(s.sub, payload, { TTL: 60 * 60 * 12, urgency: "high" });
        sent++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) await sb.from("kq_push").delete().eq("id", s.id);
        console.error("push failed", code, (e as Error).message);
      }
    }
    return new Response(JSON.stringify({ sent }), { headers: { "Content-Type": "application/json" } });
  } catch (e) {
    console.error(e);
    return new Response("error", { status: 500 });
  }
});
