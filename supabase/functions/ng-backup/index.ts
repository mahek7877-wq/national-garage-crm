// National Garage CRM — cloud backup endpoint.
// Access is controlled by a secret "garage key" the owner keeps; the database row
// is filed under sha256(key), so nobody without the key can list or read backups.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const KEEP = 60; // backups kept per garage
const MAX_BYTES = 15 * 1024 * 1024;
const BUCKET = "ng-photos";

async function garageId(key: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ng:" + key));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
const safeId = (s: string) => /^[A-Za-z0-9_-]{3,80}$/.test(s);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ ok: true, service: "ng-backup" });
  const raw = await req.text();
  if (raw.length > MAX_BYTES) return json({ error: "too_large" }, 413);
  let body: any;
  try { body = JSON.parse(raw); } catch { return json({ error: "bad_json" }, 400); }
  const key = String(body?.key || "");
  if (key.length < 20) return json({ error: "bad_key" }, 401);
  const garage = await garageId(key);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  try {
    switch (body.action) {
      case "save": {
        const data = body.data;
        if (!data || !Array.isArray(data.jobs)) return json({ error: "bad_data" }, 400);
        const { data: row, error } = await db.from("ng_backups").insert({
          garage, data, device: String(body.device || "").slice(0, 120), by_user: String(body.by || "").slice(0, 80),
          jobs: data.jobs.length, photos: Number(body.photos) || 0, bytes: raw.length,
        }).select("id, created_at").single();
        if (error) throw error;
        // prune old backups
        const { data: old } = await db.from("ng_backups").select("id").eq("garage", garage).order("created_at", { ascending: false }).range(KEEP, KEEP + 200);
        if (old?.length) await db.from("ng_backups").delete().in("id", old.map((r) => r.id));
        return json({ ok: true, id: row.id, at: row.created_at });
      }
      case "list": {
        const { data, error } = await db.from("ng_backups").select("id, created_at, device, by_user, jobs, photos, bytes").eq("garage", garage).order("created_at", { ascending: false }).limit(KEEP);
        if (error) throw error;
        return json({ ok: true, backups: data });
      }
      case "get": {
        let q = db.from("ng_backups").select("id, created_at, data").eq("garage", garage);
        q = body.id ? q.eq("id", Number(body.id)) : q.order("created_at", { ascending: false }).limit(1);
        const { data, error } = await q.maybeSingle();
        if (error) throw error;
        if (!data) return json({ error: "not_found" }, 404);
        return json({ ok: true, backup: data });
      }
      case "photo-list": {
        const { data, error } = await db.storage.from(BUCKET).list(garage, { limit: 1000 });
        if (error) throw error;
        return json({ ok: true, ids: (data || []).map((f) => f.name.replace(/\.jpg$/, "")) });
      }
      case "photo-put": {
        const id = String(body.id || ""), url = String(body.dataUrl || "");
        if (!safeId(id) || !url.startsWith("data:image/")) return json({ error: "bad_photo" }, 400);
        const bin = Uint8Array.from(atob(url.split(",")[1]), (c) => c.charCodeAt(0));
        const { error } = await db.storage.from(BUCKET).upload(`${garage}/${id}.jpg`, bin, { contentType: "image/jpeg", upsert: true });
        if (error) throw error;
        return json({ ok: true });
      }
      case "photo-get": {
        const ids: string[] = (Array.isArray(body.ids) ? body.ids : []).filter(safeId).slice(0, 20);
        const out: Record<string, string> = {};
        for (const id of ids) {
          const { data } = await db.storage.from(BUCKET).download(`${garage}/${id}.jpg`);
          if (!data) continue;
          const bytes = new Uint8Array(await data.arrayBuffer());
          let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
          out[id] = "data:image/jpeg;base64," + btoa(s);
        }
        return json({ ok: true, photos: out });
      }
      default:
        return json({ error: "bad_action" }, 400);
    }
  } catch (e) {
    return json({ error: "server", message: String((e as Error)?.message || e) }, 500);
  }
});
