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
  // Pashto-specific letters distinguish most Pashto text from Dari/Persian.
  if (/[ټډړڼږښڅځګ]/u.test(text)) return "ps";
  if (/[\u0600-\u06FF]/u.test(text)) return "fa";
  return "en";
}
function translatedText(result) {
  if (typeof result === "string") return result.trim();
  return String(result?.translated_text ?? result?.translation ?? result?.text ?? "").trim();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        "access-control-allow-origin": origin || "*",
        "access-control-allow-methods": "POST, OPTIONS",
        "access-control-allow-headers": "content-type, authorization",
        "access-control-max-age": "86400",
        "vary": "Origin"
      }});
    }
    if (url.pathname !== "/api/translate") return env.ASSETS.fetch(request);
    if (request.method !== "POST") return response({ error: "Method not allowed" }, 405, origin);
    if (!env.AI || !env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
      return response({ error: "Worker is missing AI or Supabase configuration." }, 503, origin);
    }
    const auth = request.headers.get("Authorization") || "";
    if (!auth.startsWith("Bearer ")) return response({ error: "ورود مدیر لازم است." }, 401, origin);
    try {
      const body = await request.json();
      const title = String(body.title || "").trim();
      const description = String(body.description || "").trim();
      if (!title) return response({ error: "عنوان خدمت الزامی است." }, 400, origin);
      if (title.length > 140 || description.length > 1200) return response({ error: "متن طولانی‌تر از حد مجاز است." }, 400, origin);

      // Validate the Supabase session and owner status on the server.
      const headers = { apikey: env.SUPABASE_ANON_KEY, Authorization: auth, "content-type": "application/json" };
      const userCheck = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, { headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: auth } });
      if (!userCheck.ok) return response({ error: "نشست ورود معتبر نیست؛ دوباره وارد شوید." }, 401, origin);
      const ownerCheck = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/is_workshop_owner`, { method: "POST", headers, body: "{}" });
      if (!ownerCheck.ok || await ownerCheck.json() !== true) return response({ error: "فقط مدیر اصلی اجازه ترجمه و ثبت خدمت را دارد." }, 403, origin);

      const titleSource = detectSource(title);
      const descriptionSource = description ? detectSource(description) : titleSource;
      async function translate(text, target, source) {
        if (!text) return "";
        if (source === target) return text;
        const result = await env.AI.run(MODEL, { text, source_lang: LANGS[source], target_lang: LANGS[target] });
        const value = translatedText(result);
        if (!value) throw new Error(`ترجمه به ${target} پاسخ خالی برگرداند.`);
        return value;
      }
      const output = { source_language: { title: titleSource, description: descriptionSource }, translations: {} };
      for (const target of ["fa", "ps", "en"]) {
        output.translations[target] = {
          title: await translate(title, target, titleSource),
          description: await translate(description, target, descriptionSource)
        };
      }
      return response(output, 200, origin);
    } catch (error) {
      return response({ error: error?.message || "ترجمه انجام نشد." }, 500, origin);
    }
  }
};
