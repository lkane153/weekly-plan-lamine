// Healthspan push reminders. One function, two callers:
//  - the app (subscribe / unsubscribe / test), open to the web, validated input only
//  - pg_cron every minute (tick), protected by a shared secret kept in Supabase Vault
// Stores only a push address, 3 times, labels, time zone, language, the next body-check date, the optional evening time and which app.
import postgres from "npm:postgres@3.4.4";
import webpush from "npm:web-push@3.6.7";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { max: 2, prepare: false });
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-cron-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

let secrets: Record<string, string> | null = null;
async function getSecrets() {
  if (secrets) return secrets;
  const rows = await sql`select name, decrypted_secret from vault.decrypted_secrets where name like 'healthspan_%'`;
  secrets = Object.fromEntries(rows.map((r) => [r.name, r.decrypted_secret]));
  webpush.setVapidDetails("mailto:support@arinautomate.ai", secrets.healthspan_vapid_public, secrets.healthspan_vapid_private);
  return secrets;
}

const TXT = {
  en: { burst: (n: number, l: string) => `Burst ${n}: ${l}`, burstBody: "3 minutes, vigorous: only a few words before you need a breath. Tap Done when finished.", burstBody0: "3 minutes, vigorous. Then confirm yesterday's food against your plan and set today's.", check: "Your 4-week body check is due", checkBody: "About 3 minutes. It shows whether your bursts are paying off.", test: "Reminders are on", testBody: "You will get a notification at each burst time.", eveT: "End of day", sessBody: "Open the app to start. Tap Done when you finish.", eve: { hs: "Finish any bursts left, then check today's food against your plan while it's fresh.", myplan: "Finish any bursts left and your corrective block if you skipped it. Check today's food against your plan.", plus: "Evening BAT session, then your check-in. Check today's food against your plan." } },
  fr: { burst: (n: number, l: string) => `Effort ${n} : ${l}`, burstBody: "3 minutes, intense : quelques mots seulement avant de reprendre votre souffle. Touchez Fait à la fin.", burstBody0: "3 minutes, intense. Puis confirmez votre alimentation d'hier par rapport au plan et fixez celui du jour.", check: "Votre bilan des 4 semaines est à faire", checkBody: "Environ 3 minutes. Il montre si vos efforts portent leurs fruits.", test: "Rappels activés", testBody: "Vous recevrez une notification à chaque heure d'effort.", eveT: "Fin de journée", sessBody: "Ouvrez l'appli pour commencer. Touchez Fait à la fin.", eve: { hs: "Finissez les efforts restants, puis comparez votre alimentation du jour à votre plan tant que c'est frais.", myplan: "Finissez les efforts restants et votre bloc correctif si vous l'avez sauté. Comparez votre alimentation du jour à votre plan.", plus: "Séance BAT du soir, puis votre bilan. Comparez votre alimentation du jour à votre plan." } },
};

const okTime = (s: unknown) => typeof s === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const okTz = (s: unknown) => { try { new Intl.DateTimeFormat("en", { timeZone: String(s) }); return typeof s === "string" && s.length < 64; } catch { return false; } };
const toMin = (hm: string) => +hm.slice(0, 2) * 60 + +hm.slice(3, 5);

function localNow(tz: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hm: `${p.hour}:${p.minute}` };
}

async function send(sub: { endpoint: string; p256dh: string; auth: string }, payload: Record<string, string>) {
  try {
    await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, JSON.stringify(payload), { TTL: 600 });
    return "ok";
  } catch (e) {
    const code = (e as { statusCode?: number }).statusCode;
    if (code === 404 || code === 410) { await sql`delete from healthspan.subscriptions where endpoint = ${sub.endpoint}`; return "gone"; }
    console.error("push failed", code, String(e).slice(0, 200));
    return "error";
  }
}

async function tick() {
  const subs = await sql`select * from healthspan.subscriptions`;
  let sent = 0;
  for (const s of subs) {
    const t = TXT[s.lang as "en" | "fr"] ?? TXT.en;
    const { date, hm } = localNow(s.tz);
    const now = toMin(hm);
    const done: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(s.sent || {})) if (k.startsWith(date)) done[k] = v as boolean; // keep today only
    let changed = Object.keys(done).length !== Object.keys(s.sent || {}).length;
    const due = (time: string) => { const d = now - toMin(time); return d >= 0 && d < 5; }; // 5-min window covers a missed cron run
    for (let i = 0; i < s.times.length; i++) {
      const key = `${date}#${i}`;
      if (!done[key] && due(s.times[i])) {
        const r = await send(s, { title: t.burst(i + 1, s.labels[i] || ""), body: i === 0 ? t.burstBody0 : t.burstBody, url: "./", tag: `burst-${i}` });
        if (r === "gone") { changed = false; break; }
        done[key] = true; changed = true; sent++;
      }
    }
    const ekey = `${date}#eve`;
    if (s.eve && okTime(s.eve) && !done[ekey] && due(s.eve)) {
      const r = await send(s, { title: t.eveT, body: (t.eve as Record<string, string>)[s.app] || t.eve.hs, url: "./", tag: "eve" });
      if (r !== "gone") { done[ekey] = true; changed = true; sent++; }
    }
    const items = Array.isArray(s.sched) ? s.sched : [];
    for (const it of items) {
      if (!it || it.date !== date || !okTime(it.t)) continue;
      const skey = `${date}#s:${it.k}`;
      if (done[skey] || !due(it.t)) continue;
      const r = await send(s, { title: String(it.l || "").slice(0, 100), body: t.sessBody, url: "./", tag: `sess-${it.k}` });
      if (r === "gone") break;
      done[skey] = true; changed = true; sent++;
    }
    const ckey = `${date}#check`;
    if (s.check_due && date >= String(s.check_due).slice(0, 10) && !done[ckey] && due(s.times[0])) {
      const r = await send(s, { title: t.check, body: t.checkBody, url: "./", tag: "bodycheck" });
      if (r !== "gone") { done[ckey] = true; changed = true; sent++; }
    }
    if (changed) await sql`update healthspan.subscriptions set sent = ${sql.json(done)} where id = ${s.id}`;
  }
  return { subs: subs.length, sent };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "json" }, 400); }
  const s = await getSecrets();

  if (body.action === "tick") {
    if (req.headers.get("x-cron-secret") !== s.healthspan_cron_secret) return json({ error: "forbidden" }, 403);
    return json(await tick());
  }

  const sub = body.sub as { endpoint?: string; keys?: { p256dh?: string; auth?: string } } | undefined;
  const endpoint = sub?.endpoint;
  if (typeof endpoint !== "string" || !endpoint.startsWith("https://") || endpoint.length > 1000) return json({ error: "endpoint" }, 400);

  if (body.action === "unsubscribe") {
    await sql`delete from healthspan.subscriptions where endpoint = ${endpoint}`;
    return json({ ok: true });
  }

  if (body.action === "subscribe" || body.action === "test") {
    const p256dh = sub?.keys?.p256dh, auth = sub?.keys?.auth;
    const times = Array.isArray(body.times) ? body.times.slice(0, 3) : [];
    const labels = Array.isArray(body.labels) ? body.labels.slice(0, 3).map((x) => String(x).slice(0, 60)) : [];
    const lang = body.lang === "fr" ? "fr" : "en";
    const tz = okTz(body.tz) ? String(body.tz) : "UTC";
    const eve = okTime(body.eve) ? String(body.eve) : null;
    const app = ["hs", "plus", "myplan"].includes(String(body.app)) ? String(body.app) : "hs";
    const sched = (Array.isArray(body.sched) ? body.sched : []).slice(0, 40).filter((x: Record<string, unknown>) => x && typeof x.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x.date) && okTime(x.t) && typeof x.k === "string" && /^[a-z]{1,12}$/.test(x.k))
      .map((x: Record<string, unknown>) => ({ date: x.date, t: x.t, k: x.k, l: String(x.l || "").slice(0, 100) }));
    const checkDue = typeof body.checkDue === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.checkDue) ? body.checkDue : null;
    if (typeof p256dh !== "string" || typeof auth !== "string" || p256dh.length > 200 || auth.length > 100) return json({ error: "keys" }, 400);
    if (!times.length || !times.every(okTime)) return json({ error: "times" }, 400);
    await sql`insert into healthspan.subscriptions (endpoint, p256dh, auth, tz, lang, times, labels, check_due, eve, app, sched, updated_at)
      values (${endpoint}, ${p256dh}, ${auth}, ${tz}, ${lang}, ${times}, ${labels}, ${checkDue}, ${eve}, ${app}, ${sql.json(sched)}, now())
      on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, tz = excluded.tz, lang = excluded.lang,
        times = excluded.times, labels = excluded.labels, check_due = excluded.check_due, eve = excluded.eve, app = excluded.app, sched = excluded.sched, updated_at = now()`;
    if (body.action === "test") {
      const t = TXT[lang];
      const r = await send({ endpoint, p256dh, auth }, { title: t.test, body: t.testBody, url: "./", tag: "test" });
      return json({ ok: r === "ok", result: r });
    }
    return json({ ok: true });
  }
  return json({ error: "action" }, 400);
});
