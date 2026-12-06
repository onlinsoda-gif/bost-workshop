import { buildPushPayload } from "@block65/webcrypto-web-push";

const MODEL = "@cf/meta/m2m100-1.2b";
const LANGS = { fa: "fa", ps: "ps", en: "en" };

function response(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": origin || "*",
      "vary": "Origin"
    }
  });
}
function detectSource(text) {
  if (/[ټډړڼږښڅځګ]/u.test(text)) return "ps";
  if (/[\u0600-\u06FF]/u.test(text)) return "fa";
  return "en";
}
function translatedText(result) {
  if (typeof result === "string") return result.trim();
  return String(result?.translated_text ?? result?.translation ?? result?.text ?? "").trim();
}
function cors(request) {
  const origin = request.headers.get("Origin") || "";
  return {
    "access-control-allow-origin": origin || "*",
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type, authorization",
    "access-control-max-age": "86400",
    "vary": "Origin"
  };
}
async function requireAdmin(request, env) {
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) throw Object.assign(new Error("ورود مدیر لازم است."), { status: 401 });
  const headers = { apikey: env.SUPABASE_ANON_KEY, Authorization: auth, "content-type": "application/json" };
  const user = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, { headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: auth } });
  if (!user.ok) throw Object.assign(new Error("نشست ورود معتبر نیست؛ دوباره وارد شوید."), { status: 401 });
  const check = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/is_workshop_admin`, { method: "POST", headers, body: "{}" });
  if (!check.ok || await check.json() !== true) throw Object.assign(new Error("این حساب دسترسی مدیر ندارد."), { status: 403 });
  return headers;
}
async function translate(request, env, origin) {
  if (!env.AI || !env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return response({ error: "Worker is missing AI or Supabase configuration." }, 503, origin);
  try {
    const headers = await requireAdmin(request, env);
    const body = await request.json();
    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim();
    if (!title) return response({ error: "عنوان خدمت الزامی است." }, 400, origin);
    if (title.length > 140 || description.length > 1200) return response({ error: "متن طولانی‌تر از حد مجاز است." }, 400, origin);
    const titleSource = detectSource(title);
    const descriptionSource = description ? detectSource(description) : titleSource;
    async function translateText(text, target, source) {
      if (!text || source === target) return text;
      const result = await env.AI.run(MODEL, { text, source_lang: LANGS[source], target_lang: LANGS[target] });
      const value = translatedText(result);
      if (!value) throw new Error(`ترجمه به ${target} پاسخ خالی برگرداند.`);
      return value;
    }
    const output = { source_language: { title: titleSource, description: descriptionSource }, translations: {} };
    for (const target of ["fa", "ps", "en"]) {
      output.translations[target] = {
        title: await translateText(title, target, titleSource),
        description: await translateText(description, target, descriptionSource)
      };
    }
    return response(output, 200, origin);
  } catch (error) { return response({ error: error?.message || "ترجمه انجام نشد." }, error.status || 500, origin); }
}
async function sendPush(request, env, origin) {
  const required = ["SUPABASE_URL", "SUPABASE_ANON_KEY", "VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY", "VAPID_SUBJECT"];
  const missing = required.filter(k => !env[k]);
  if (missing.length) return response({ error: `تنظیمات Worker ناقص است: ${missing.join(", ")}` }, 503, origin);
  try {
    const headers = await requireAdmin(request, env);
    const body = await request.json();
    const title = String(body.title || "").trim();
    const message = String(body.body || "").trim();
    const url = String(body.url || "/");
    const targetUserId = body.target_user_id ? String(body.target_user_id) : null;
    if (!title || title.length > 140 || message.length > 450) return response({ error: "عنوان الزامی است و متن نباید بیش از ۴۵۰ نویسه باشد." }, 400, origin);
    if (targetUserId && !/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(targetUserId)) return response({ error: "شناسه کاربر معتبر نیست." }, 400, origin);
    const safeUrl = url.startsWith("/") ? url : "/";
    const rpc = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/get_push_subscriptions_for_admin`, {
      method: "POST", headers, body: JSON.stringify({ target_user_id: targetUserId })
    });
    if (!rpc.ok) throw new Error(`خواندن اشتراک‌های اعلان از Supabase ناموفق بود (${rpc.status}). فایل SQL جدید Push را اجرا کنید.`);
    const subscriptions = await rpc.json();
    if (!Array.isArray(subscriptions)) throw new Error("پاسخ اشتراک‌های Supabase معتبر نیست.");
    const vapid = { subject: env.VAPID_SUBJECT, publicKey: env.VAPID_PUBLIC_KEY, privateKey: env.VAPID_PRIVATE_KEY };
    let sent = 0, failed = 0, expired = 0;
    const results = await Promise.all(subscriptions.map(async row => {
      try {
        const lang = ["fa", "ps", "en"].includes(row.preferred_language) ? row.preferred_language : "fa";
        const localizedTitle = body.translations?.[lang]?.title || title;
        const localizedBody = body.translations?.[lang]?.body || message;
        const payload = await buildPushPayload({
          data: JSON.stringify({ title: localizedTitle, body: localizedBody, url: safeUrl, icon: "/assets/icon-192.png", badge: "/assets/icon-192.png", tag: body.tag || "bost-workshop-announcement" }),
          options: { ttl: 60 * 60, urgency: "normal" }
        }, row.subscription, vapid);
        const result = await fetch(row.subscription.endpoint, payload);
        if (result.status === 404 || result.status === 410) {
          expired++;
          // The SQL cleanup RPC only deletes the exact endpoint and requires an authenticated admin.
          await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/delete_push_subscription_for_admin`, {
            method: "POST", headers, body: JSON.stringify({ target_endpoint: row.subscription.endpoint })
          }).catch(() => {});
          return { ok: false, expired: true };
        }
        if (!result.ok) { failed++; return { ok: false, status: result.status }; }
        sent++; return { ok: true };
      } catch (_) { failed++; return { ok: false }; }
    }));
    return response({ ok: true, total: subscriptions.length, sent, failed, expired, target_user_id: targetUserId }, 200, origin);
  } catch (error) { return response({ error: error?.message || "ارسال اعلان انجام نشد." }, error.status || 500, origin); }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(request) });
    if (url.pathname === "/api/translate") {
      if (request.method !== "POST") return response({ error: "Method not allowed" }, 405, origin);
      return translate(request, env, origin);
    }
    if (url.pathname === "/api/push/send") {
      if (request.method !== "POST") return response({ error: "Method not allowed" }, 405, origin);
      return sendPush(request, env, origin);
    }
    return env.ASSETS.fetch(request);
  }
};
