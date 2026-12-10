// MECHA STRIKE — "run" Edge Function (anti-cheat for rankings)
// Rankings are per server and per difficulty (diff 0 Easy, 1 Normal, 2 Hard, 3 Nightmare).
// start:  creates a run ticket on the server and returns its id.
// submit: checks the finished run against the ticket (real elapsed time, score/stage/damage limits)
//         and only then writes the ranking tables (scores / world_boss), which players can no longer write directly.
import { createClient } from "npm:@supabase/supabase-js@2.119.2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

const URL_ = Deno.env.get("SUPABASE_URL")!;
let SECRET = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); if (k.default) SECRET = k.default; } catch (_) { /* keep legacy key */ }
const admin = createClient(URL_, SECRET, { auth: { persistSession: false, autoRefreshToken: false } });

// ---- limits (generous: about 4-5x what a max-power, never-hit bot reaches; see tools/README) ----
const WB_TIME = 75, WB_EPOCH = Date.UTC(2026, 0, 5), WEEK = 7 * 864e5;
const MAX_RUNS_PER_MIN = 8;
const SRV = /^[A-Za-z0-9-]{2,8}$/;
const scoreCap = (dur: number, stage: number) => dur * 2500 * Math.max(1, stage) + 50000;
const stageCap = (dur: number) => 1 + Math.floor(dur / 45);
const killCap = (dur: number) => 20 + dur * 8;
const wbDmgCap = (dur: number) => 20000 + Math.min(dur, WB_TIME + 10) * 8000;

const int = (v: unknown, max: number) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n >= 0 ? Math.min(n, max) : -1;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);

  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "auth" }, 401);
  const { data: ud, error: ue } = await admin.auth.getUser(token);
  if (ue || !ud?.user) return json({ error: "auth" }, 401);
  const uid = ud.user.id;

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch (_) { return json({ error: "body" }, 400); }

  if (body.action === "start") {
    const mode = body.mode === "wb" ? "wb" : body.mode === "coop" ? "coop" : "normal";
    const server = typeof body.server === "string" && SRV.test(body.server) ? body.server : "s1";
    const diff = mode === "normal" ? Math.min(3, Math.max(0, Math.floor(Number(body.diff ?? 1)) || 0)) : 1;
    const since = new Date(Date.now() - 60_000).toISOString();
    const { count } = await admin.from("runs").select("id", { count: "exact", head: true }).eq("user_id", uid).gte("started_at", since);
    if ((count ?? 0) >= MAX_RUNS_PER_MIN) return json({ error: "rate" }, 429);
    const season = Math.floor((Date.now() - WB_EPOCH) / WEEK);
    const { data, error } = await admin.from("runs").insert({ user_id: uid, mode, server, season, diff }).select("id, started_at").single();
    if (error) return json({ error: "db" }, 500);
    return json({ id: data.id, t: data.started_at });
  }

  if (body.action === "submit") {
    const id = String(body.id ?? "");
    if (!/^[0-9a-f-]{36}$/.test(id)) return json({ error: "id" }, 400);
    const { data: run } = await admin.from("runs").select("*").eq("id", id).eq("user_id", uid).maybeSingle();
    if (!run) return json({ error: "run" }, 404);
    if (run.submitted_at) return json({ error: "used" }, 409);

    const elapsed = (Date.now() - new Date(run.started_at).getTime()) / 1000;
    const dur = Math.max(0, Math.min(Number(body.dur) || 0, 86400));
    const score = int(body.score, 2_000_000_000), stage = int(body.stage, 9999), kills = int(body.kills, 10_000_000), dmg = int(body.dmg, 2_000_000_000);
    const reasons: string[] = [];
    if (score < 0 || stage < 1 || kills < 0) reasons.push("format");
    if (dur > elapsed + 3) reasons.push("time");
    if (run.mode === "wb") {
      if (dmg < 0) reasons.push("format");
      if (dur > WB_TIME + 15) reasons.push("wb-time");
      if (dmg > wbDmgCap(dur)) reasons.push("wb-dmg");
    } else {
      if (stage > stageCap(dur)) reasons.push("stage");
      if (score > scoreCap(dur, stage)) reasons.push("score");
      if (kills > killCap(dur)) reasons.push("kills");
    }
    const verdict = reasons.length ? "rejected:" + reasons.join(",") : "ok";
    // mark the ticket used first so it can never be replayed
    const { data: claimed } = await admin.from("runs")
      .update({ submitted_at: new Date().toISOString(), score, stage, kills, dur, dmg: Math.max(0, dmg), verdict })
      .eq("id", id).is("submitted_at", null).select("id");
    if (!claimed || !claimed.length) return json({ error: "used" }, 409);
    if (reasons.length) return json({ ok: false, verdict });
    if (run.mode === "coop") return json({ ok: true, verdict, ranked: false });

    const now = new Date().toISOString();
    if (run.mode === "wb") {
      const { data: cur } = await admin.from("world_boss").select("best,total,tries").eq("user_id", uid).eq("season", run.season).maybeSingle();
      const row = {
        user_id: uid, season: run.season,
        best: Math.max(Number(cur?.best ?? 0), dmg),
        total: Number(cur?.total ?? 0) + dmg,
        tries: Number(cur?.tries ?? 0) + 1,
        updated_at: now,
      };
      const { error } = await admin.from("world_boss").upsert(row);
      if (error) return json({ error: "db" }, 500);
      return json({ ok: true, verdict, best: row.best, total: row.total, tries: row.tries, season: run.season });
    }
    const diff = Number(run.diff ?? 1);
    const { data: cur } = await admin.from("scores").select("best,stage").eq("user_id", uid).eq("server", run.server).eq("diff", diff).maybeSingle();
    const better = !cur || score > Number(cur.best);
    if (better) {
      const { error } = await admin.from("scores").upsert({ user_id: uid, server: run.server, diff, best: Math.min(score, 999_999_999), stage, updated_at: now });
      if (error) return json({ error: "db" }, 500);
    }
    return json({ ok: true, verdict, best: better ? score : Number(cur!.best), server: run.server, diff });
  }

  return json({ error: "action" }, 400);
});
