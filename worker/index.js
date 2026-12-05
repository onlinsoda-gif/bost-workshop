
import { buildPushPayload } from "@block65/webcrypto-web-push";

const MODEL = "@cf/meta/m2m100-1.2b";
const LANGS = { fa: "fa", ps: "ps", en: "en" };

// ------------------------------
// General helpers
// ------------------------------

function response(data, status = 200, origin = "*") {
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

function cors(request) {
  const origin = request.headers.get("Origin") || "*";

  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type, authorization",
    "access-control-max-age": "86400",
    "vary": "Origin"
  };
}

function detectSource(text) {
  if (/[ټډړڼږښڅځګ]/u.test(text)) return "ps";
  if (/[\u0600-\u06FF]/u.test(text)) return "fa";
  return "en";
}

function translatedText(result) {
  if (typeof result === "string") return result.trim();

  return String(
    result?.translated_text ??
    result?.translation ??
    result?.text ??
    ""
  ).trim();
}

function getAnonKey(env) {
  return env.SUPABASE_ANON_KEY ||
    env.SUPABASE_PUBLISHABLE_KEY;
}

function validUUID(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function safeNotificationUrl(value) {
  const url = String(value || "/");

  if (
    url.startsWith("/") &&
    !url.startsWith("//") &&
    !url.includes("\\")
  ) {
    return url;
  }

  return "/";
}

// ------------------------------
// Admin authentication
// ------------------------------

async function requireAdmin(request, env) {
  const auth = request.headers.get("Authorization") || "";
  const anonKey = getAnonKey(env);

  if (!env.SUPABASE_URL || !anonKey) {
    throw Object.assign(
      new Error("تنظیمات Supabase در Worker کامل نیست."),
      { status: 503 }
    );
  }

  if (!auth.startsWith("Bearer ")) {
    throw Object.assign(
      new Error("ورود مدیر لازم است."),
      { status: 401 }
    );
  }

  const headers = {
    apikey: anonKey,
    Authorization: auth,
    "content-type": "application/json"
  };

  const user = await fetch(
    `${env.SUPABASE_URL}/auth/v1/user`,
    {
      headers: {
        apikey: anonKey,
        Authorization: auth
      }
    }
  );

  if (!user.ok) {
    throw Object.assign(
      new Error("نشست ورود معتبر نیست؛ دوباره وارد شوید."),
      { status: 401 }
    );
  }

  const check = await fetch(
    `${env.SUPABASE_URL}/rest/v1/rpc/is_workshop_admin`,
    {
      method: "POST",
      headers,
      body: "{}"
    }
  );

  if (!check.ok) {
    throw Object.assign(
      new Error("بررسی دسترسی مدیر در Supabase ناموفق بود."),
      { status: 403 }
    );
  }

  const isAdmin = await check.json();

  if (isAdmin !== true) {
    throw Object.assign(
      new Error("این حساب دسترسی مدیر ندارد."),
      { status: 403 }
    );
  }

  return headers;
}

// ------------------------------
// Translation API
// ------------------------------

async function translate(request, env, origin) {
  if (
    !env.AI ||
    !env.SUPABASE_URL ||
    !getAnonKey(env)
  ) {
    return response({
      error: "Worker is missing AI or Supabase configuration."
    }, 503, origin);
  }

  try {
    const headers = await requireAdmin(request, env);
    const body = await request.json();

    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim();

    if (!title) {
      return response({
        error: "عنوان خدمت الزامی است."
      }, 400, origin);
    }

    if (title.length > 140 || description.length > 1200) {
      return response({
        error: "متن طولانی‌تر از حد مجاز است."
      }, 400, origin);
    }

    const titleSource = detectSource(title);
    const descriptionSource = description
      ? detectSource(description)
      : titleSource;

    async function translateText(text, target, source) {
      if (!text || source === target) return text;

      const result = await env.AI.run(MODEL, {
        text,
        source_lang: LANGS[source],
        target_lang: LANGS[target]
      });

      const value = translatedText(result);

      if (!value) {
        throw new Error(
          `ترجمه به ${target} پاسخ خالی برگرداند.`
        );
      }

      return value;
    }

    const output = {
      source_language: {
        title: titleSource,
        description: descriptionSource
      },
      translations: {}
    };

    for (const target of ["fa", "ps", "en"]) {
      output.translations[target] = {
        title: await translateText(
          title,
          target,
          titleSource
        ),
        description: await translateText(
          description,
          target,
          descriptionSource
        )
      };
    }

    return response(output, 200, origin);

  } catch (error) {
    return response({
      error: error?.message || "ترجمه انجام نشد."
    }, error.status || 500, origin);
  }
}

// ------------------------------
// Push notification API
// ------------------------------

async function sendPush(request, env, origin) {
  const required = [
    "SUPABASE_URL",
    "VAPID_PUBLIC_KEY",
    "VAPID_PRIVATE_KEY",
    "VAPID_SUBJECT"
  ];

  const missing = required.filter(key => !env[key]);

  if (!getAnonKey(env)) {
    missing.push("SUPABASE_ANON_KEY or SUPABASE_PUBLISHABLE_KEY");
  }

  if (missing.length) {
    return response({
      error: `تنظیمات Worker ناقص است: ${missing.join(", ")}`
    }, 503, origin);
  }

  try {
    const headers = await requireAdmin(request, env);
    const body = await request.json();

    const title = String(body.title || "").trim();
    const message = String(body.body || "").trim();

    const targetUserId = body.target_user_id
      ? String(body.target_user_id)
      : null;

    const safeUrl = safeNotificationUrl(body.url);

    if (
      !title ||
      title.length > 140 ||
      message.length > 450
    ) {
      return response({
        error: "عنوان الزامی است و متن نباید بیش از ۴۵۰ نویسه باشد."
      }, 400, origin);
    }

    if (targetUserId && !validUUID(targetUserId)) {
      return response({
        error: "شناسه کاربر معتبر نیست."
      }, 400, origin);
    }

    // Get subscriptions from Supabase

    const rpc = await fetch(
      `${env.SUPABASE_URL}/rest/v1/rpc/get_push_subscriptions_for_admin`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          target_user_id: targetUserId
        })
      }
    );

    if (!rpc.ok) {
      throw new Error(
        `خواندن اشتراک‌های اعلان از Supabase ناموفق بود (${rpc.status}). تابع SQL مربوط به Push را بررسی کنید.`
      );
    }

    const subscriptions = await rpc.json();

    if (!Array.isArray(subscriptions)) {
      throw new Error(
        "پاسخ اشتراک‌های Supabase معتبر نیست."
      );
    }

    const vapid = {
      subject: env.VAPID_SUBJECT,
      publicKey: env.VAPID_PUBLIC_KEY,
      privateKey: env.VAPID_PRIVATE_KEY
    };

    let sent = 0;
    let failed = 0;
    let expired = 0;

    // Send notification to each device

    await Promise.all(
      subscriptions.map(async row => {
        try {
          const subscription = row.subscription;

          if (
            !subscription ||
            typeof subscription.endpoint !== "string" ||
            !subscription.endpoint.startsWith("https://")
          ) {
            failed++;
            return;
          }

          const lang = [
            "fa",
            "ps",
            "en"
          ].includes(row.preferred_language)
            ? row.preferred_language
            : "fa";

          const localized = body.translations?.[lang] || {};

          const localizedTitle =
            localized.title || title;

          const localizedBody =
            localized.body ||
            localized.description ||
            message;

          const payload = await buildPushPayload(
            {
              data: JSON.stringify({
                title: localizedTitle,
                body: localizedBody,
                url: safeUrl,
                icon: "/assets/icon-192.png",
                badge: "/assets/icon-192.png",
                tag: body.tag || "bost-workshop-announcement"
              }),
              options: {
                ttl: 60 * 60,
                urgency: "normal"
              }
            },
            subscription,
            vapid
          );

          const result = await fetch(
            subscription.endpoint,
            payload
          );

          if (
            result.status === 404 ||
            result.status === 410
          ) {
            expired++;

            await fetch(
              `${env.SUPABASE_URL}/rest/v1/rpc/delete_push_subscription_for_admin`,
              {
                method: "POST",
                headers,
                body: JSON.stringify({
                  target_endpoint: subscription.endpoint
                })
              }
            ).catch(() => {});

            return;
          }

          if (!result.ok) {
            failed++;
            return;
          }

          sent++;

        } catch (error) {
          failed++;
        }
      })
    );

    return response({
      ok: true,
      total: subscriptions.length,
      sent,
      failed,
      expired,
      target_user_id: targetUserId
    }, 200, origin);

  } catch (error) {
    return response({
      error: error?.message || "ارسال اعلان انجام نشد."
    }, error.status || 500, origin);
  }
}

// ------------------------------
// Main Worker
// ------------------------------

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "*";

    // CORS preflight

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: cors(request)
      });
    }

    // Translation endpoint

    if (url.pathname === "/api/translate") {
      if (request.method !== "POST") {
        return response({
          error: "Method not allowed"
        }, 405, origin);
      }

      return translate(request, env, origin);
    }

    // Push notification endpoint

    if (url.pathname === "/api/push/send") {
      if (request.method !== "POST") {
        return response({
          error: "Method not allowed"
        }, 405, origin);
      }

      return sendPush(request, env, origin);
    }

    // Static assets / PWA

    if (
      env.ASSETS &&
      typeof env.ASSETS.fetch === "function"
    ) {
      return env.ASSETS.fetch(request);
    }

    // Prevent undefined.fetch error

    return response({
      error: "ASSETS binding is not configured",
      message: "Static assets binding is missing in Cloudflare Worker.",
      path: url.pathname
    }, 404, origin);
  }
};
