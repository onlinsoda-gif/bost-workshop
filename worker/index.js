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
    // Prefer the editor's selected language. Automatic script detection is only
    // a fallback because short Pashto titles may not contain Pashto-specific letters.
    const requestedSource = ["fa", "ps", "en"].includes(body.source_language)
      ? body.source_language
      : null;
    const titleSource = requestedSource || detectSource(title);
    const descriptionSource = requestedSource || (description ? detectSource(description) : titleSource);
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

function base64Url(bytes) {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function pemToBytes(pem) {
  const clean = pem.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, "");
  const binary = atob(clean);
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}
let cachedFcmAccessToken = null;
let cachedFcmAccessExpiry = 0;
async function getFcmAccessToken(serviceAccount) {
  if (cachedFcmAccessToken && Date.now() < cachedFcmAccessExpiry - 60000) return cachedFcmAccessToken;
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(new TextEncoder().encode(JSON.stringify({ alg: "RS256", typ: "JWT" })));
  const claims = base64Url(new TextEncoder().encode(JSON.stringify({
    iss: serviceAccount.client_email,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600
  })));
  const unsigned = `${header}.${claims}`;
  const key = await crypto.subtle.importKey(
    "pkcs8", pemToBytes(serviceAccount.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]
  );
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned));
  const assertion = `${unsigned}.${base64Url(new Uint8Array(signature))}`;
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion
    })
  });
  const tokenData = await tokenResponse.json();
  if (!tokenResponse.ok || !tokenData.access_token) {
    throw new Error(`دریافت مجوز Firebase ناموفق بود: ${tokenData.error_description || tokenData.error || tokenResponse.status}`);
  }
  cachedFcmAccessToken = tokenData.access_token;
  cachedFcmAccessExpiry = Date.now() + Number(tokenData.expires_in || 3600) * 1000;
  return cachedFcmAccessToken;
}
async function sendFcmNotifications(env, headers, body, title, message, targetUserId) {
  if (!env.FIREBASE_SERVICE_ACCOUNT) return { total: 0, sent: 0, failed: 0, skipped: true };
  let serviceAccount;
  try {
    serviceAccount = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  } catch (_) {
    throw new Error("Secret با نام FIREBASE_SERVICE_ACCOUNT باید JSON کامل حساب سرویس Firebase باشد.");
  }
  if (!serviceAccount.project_id || !serviceAccount.client_email || !serviceAccount.private_key) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT فاقد project_id یا client_email یا private_key است.");
  }
  const rpc = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/get_fcm_tokens_for_admin`, {
    method: "POST", headers, body: JSON.stringify({ target_user_id: targetUserId })
  });
  if (!rpc.ok) throw new Error(`خواندن توکن‌های اندروید از Supabase ناموفق بود (${rpc.status}). فایل supabase/fcm-notifications.sql را اجرا کنید.`);
  const rows = await rpc.json();
  if (!Array.isArray(rows)) throw new Error("پاسخ توکن‌های Firebase از Supabase معتبر نیست.");
  if (!rows.length) return { total: 0, sent: 0, failed: 0 };
  const accessToken = await getFcmAccessToken(serviceAccount);
  let sent = 0, failed = 0;
  await Promise.all(rows.map(async row => {
    const lang = ["fa", "ps", "en"].includes(row.preferred_language) ? row.preferred_language : "fa";
    const localizedTitle = body.translations?.[lang]?.title || title;
    const localizedBody = body.translations?.[lang]?.body || message;
    const payload = {
      message: {
        token: row.token,
        notification: {
          title: localizedTitle,
          body: localizedBody || "اطلاعیه جدیدی از بست ورکشاپ دارید."
        },
        data: { url: body.url?.startsWith("/") ? body.url : "/index.html" },
        android: { priority: "HIGH", notification: { channel_id: "bost_workshop_notifications" } }
      }
    };
    try {
      const result = await fetch(`https://fcm.googleapis.com/v1/projects/${encodeURIComponent(serviceAccount.project_id)}/messages:send`, {
        method: "POST",
        headers: { authorization: `Bearer ${accessToken}`, "content-type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (result.ok) { sent++; return; }
      const detail = await result.json().catch(() => ({}));
      // Remove expired/unregistered device tokens only.
      const code = detail?.error?.details?.find(x => x["@type"]?.includes("FcmError"))?.errorCode;
      if (code === "UNREGISTERED" || result.status === 404) {
        await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/delete_fcm_token_for_admin`, {
          method: "POST", headers, body: JSON.stringify({ target_token: row.token })
        }).catch(() => {});
      }
      failed++;
    } catch (_) { failed++; }
  }));
  return { total: rows.length, sent, failed };
}
async function sendPush(request, env, origin) {
  const missing = ["SUPABASE_URL", "SUPABASE_ANON_KEY"].filter(k => !env[k]);
  if (missing.length) return response({ error: `تنظیمات Worker ناقص است: ${missing.join(", ")}` }, 503, origin);
  try {
    const headers = await requireAdmin(request, env);
    const body = await request.json();
    const title = String(body.title || "").trim();
    const message = String(body.body || "").trim();
    const targetUserId = body.target_user_id ? String(body.target_user_id) : null;
    if (!title || title.length > 140 || message.length > 450) {
      return response({ error: "عنوان الزامی است و متن نباید بیش از ۴۵۰ نویسه باشد." }, 400, origin);
    }
    if (targetUserId && !/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(targetUserId)) {
      return response({ error: "شناسه کاربر معتبر نیست." }, 400, origin);
    }

    let web = { total: 0, sent: 0, failed: 0, skipped: true };
    let fcm = { total: 0, sent: 0, failed: 0, skipped: true };
    const warnings = [];

    const hasVapid = env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY && env.VAPID_SUBJECT;
    if (hasVapid) {
      try {
        const rpc = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/get_push_subscriptions_for_admin`, {
          method: "POST", headers, body: JSON.stringify({ target_user_id: targetUserId })
        });
        if (!rpc.ok) throw new Error(`خواندن اشتراک‌های وب ناموفق بود (${rpc.status}).`);
        const subscriptions = await rpc.json();
        if (!Array.isArray(subscriptions)) throw new Error("پاسخ اشتراک‌های وب معتبر نیست.");
        const vapid = { subject: env.VAPID_SUBJECT, publicKey: env.VAPID_PUBLIC_KEY, privateKey: env.VAPID_PRIVATE_KEY };
        let sent = 0, failed = 0;
        await Promise.all(subscriptions.map(async row => {
          try {
            const lang = ["fa", "ps", "en"].includes(row.preferred_language) ? row.preferred_language : "fa";
            const payload = await buildPushPayload({
              data: JSON.stringify({
                title: body.translations?.[lang]?.title || title,
                body: body.translations?.[lang]?.body || message,
                url: body.url?.startsWith("/") ? body.url : "/",
                icon: "/assets/icon-192.png", badge: "/assets/icon-192.png",
                tag: body.tag || "bost-workshop-announcement"
              }),
              options: { ttl: 3600, urgency: "normal" }
            }, row.subscription, vapid);
            const result = await fetch(row.subscription.endpoint, payload);
            if (result.status === 404 || result.status === 410) {
              await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/delete_push_subscription_for_admin`, {
                method: "POST", headers, body: JSON.stringify({ target_endpoint: row.subscription.endpoint })
              }).catch(() => {});
              failed++; return;
            }
            if (result.ok) sent++; else failed++;
          } catch (_) { failed++; }
        }));
        web = { total: subscriptions.length, sent, failed };
      } catch (error) {
        warnings.push(`Web Push: ${error.message || error}`);
        web = { total: 0, sent: 0, failed: 0, error: error.message || String(error) };
      }
    }

    try {
      fcm = await sendFcmNotifications(env, headers, body, title, message, targetUserId);
    } catch (error) {
      warnings.push(`Android FCM: ${error.message || error}`);
      fcm = { total: 0, sent: 0, failed: 0, error: error.message || String(error) };
    }

    if (web.skipped && fcm.skipped) {
      throw new Error("هیچ کانال اعلانی پیکربندی نشده است؛ تنظیمات VAPID یا FIREBASE_SERVICE_ACCOUNT را بررسی کنید.");
    }
    if (web.error && fcm.error) {
      throw new Error(`ارسال اعلان انجام نشد. ${warnings.join(" | ")}`);
    }
    const total = web.total + fcm.total;
    const sent = web.sent + fcm.sent;
    const failed = web.failed + fcm.failed;
    return response({
      ok: true, total, sent, failed,
      web: { total: web.total, sent: web.sent, failed: web.failed },
      android: { total: fcm.total, sent: fcm.sent, failed: fcm.failed },
      warnings,
      target_user_id: targetUserId
    }, 200, origin);
  } catch (error) {
    return response({ error: error?.message || "ارسال اعلان انجام نشد." }, error.status || 500, origin);
  }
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
