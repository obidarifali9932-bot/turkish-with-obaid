// خادم «تعلم التركية مع عبيد» — يمرّر الطلبات إلى Google Gemini (الطبقة المجانية)
// المتغيرات في Cloudflare:
//   GEMINI_KEY      (Secret)  مفتاح Gemini من Google AI Studio — إجباري
//   ALLOWED_ORIGIN  (نص)      رابط موقع التطبيق، مثل https://name.github.io — يُنصح به
//   MODEL           (نص)      اختياري، اسم نموذج Gemini بدل الافتراضي
const MODELS = ["gemini-flash-latest", "gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-flash-lite-latest"];
const hits = new Map(); // حدّ بسيط لكل عنوان IP

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGIN || "*").split(",").map(s => s.trim().replace(/\/$/, ""));
    const okOrigin = allowed.includes("*") || allowed.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": allowed.includes("*") ? "*" : (okOrigin ? origin : allowed[0]),
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "content-type",
      "Vary": "Origin",
    };
    const out = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "content-type": "application/json; charset=utf-8" } });

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method === "GET") return out({ ok: true, name: "obaid-ai", key: !!env.GEMINI_KEY });
    if (req.method !== "POST") return out({ error: "method" }, 405);
    if (!okOrigin) return out({ error: "origin" }, 403);
    if (!env.GEMINI_KEY) return out({ error: "no_key" }, 500);

    // 15 طلب في الدقيقة لكل مستخدم
    const ip = req.headers.get("CF-Connecting-IP") || "x", now = Date.now();
    const h = (hits.get(ip) || []).filter(t => now - t < 60000);
    if (h.length >= 15) return out({ error: "rate_limited" }, 429);
    h.push(now); hits.set(ip, h);
    if (hits.size > 5000) hits.clear();

    let body;
    try { body = await req.json(); } catch { return out({ error: "bad_json" }, 400); }
    let msgs = Array.isArray(body.messages) ? body.messages : [];
    msgs = msgs.filter(m => m && typeof m.content === "string" && (m.role === "user" || m.role === "assistant")).slice(-14);
    if (!msgs.length || msgs[0].role !== "user") return out({ error: "bad_messages" }, 400);
    const size = msgs.reduce((a, m) => a + m.content.length, 0);
    if (size > 16000) return out({ error: "too_long" }, 413);

    // صور اختيارية (للترجمة من الكاميرا): حتى صورتين، كل وحدة أقل من 4 ميغا تقريباً
    const imgs = (Array.isArray(body.images) ? body.images : []).slice(0, 2)
      .filter(i => i && typeof i.data === "string" && /^image\/(jpeg|png|webp|heic|heif)$/.test(i.mime || "") && i.data.length < 5500000);
    const contents = msgs.map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));
    if (imgs.length) contents[contents.length - 1].parts.unshift(...imgs.map(i => ({ inline_data: { mime_type: i.mime, data: i.data } })));
    const payload = JSON.stringify({ contents, generationConfig: { temperature: imgs.length ? 0.2 : 0.8, maxOutputTokens: 4096 } });
    const list = env.MODEL ? [env.MODEL, ...MODELS] : MODELS;

    let last = "";
    for (const model of list) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
        body: payload,
      });
      if (r.status === 404) { last = "model " + model + " not found"; continue; }
      const j = await r.json().catch(() => ({}));
      if (r.status === 429) { last = "rate_limited"; continue; } // جرّب نموذجاً آخر له حد مستقل
      if (!r.ok) return out({ error: (j.error && j.error.message) || ("upstream " + r.status) }, 502);
      const parts = (((j.candidates || [])[0] || {}).content || {}).parts || [];
      const text = parts.filter(p => !p.thought).map(p => p.text || "").join("").trim();
      if (!text) return out({ error: "empty" }, 502);
      return out({ text, model });
    }
    return out({ error: last || "unavailable" }, last === "rate_limited" ? 429 : 502);
  },
};
