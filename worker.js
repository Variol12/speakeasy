const MODEL = "@cf/meta/llama-3.2-3b-instruct";
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 12;
const requestsByIp = new Map();

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}

function allowRequest(ip) {
  const now = Date.now();
  const recent = (requestsByIp.get(ip) || []).filter(time => now - time < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) return false;
  recent.push(now);
  requestsByIp.set(ip, recent);
  if (requestsByIp.size > 500) {
    for (const [key, times] of requestsByIp) {
      if (!times.some(time => now - time < RATE_WINDOW_MS)) requestsByIp.delete(key);
    }
  }
  return true;
}

function systemPrompt(level, mode) {
  const levels = {
    starter: "Starter (debutan nèt)",
    beginner: "Beginner (debutan)",
    intermediate: "Intermediate (entèmedyè)",
    upper: "Upper-intermediate (entèmedyè siperyè)",
    advanced: "Advanced (avanse)"
  };
  const modes = {
    chat: "Reponn kesyon elèv la sou aprann anglè.",
    conversation: "Fè yon konvèsasyon pratik. Pale sitou an anglè, poze yon sèl kesyon kout chak fwa, epi apre repons elèv la bay yon ti koreksyon oswa konsèy an kreyòl.",
    grammar: "Anseye gramè anglè avèk yon eksplikasyon klè an kreyòl, fòmil senp, egzanp anglè ak yon ti egzèsis.",
    vocabulary: "Anseye vokabilè anglè: sans an kreyòl, pwononsyasyon apwoksimatif, de egzanp anglè ak yon kesyon pratik.",
    lesson: "Ede elèv la konprann yon sijè oswa leson SpeakEasy. Mande tit leson an si li pa bay li."
  };
  return `Ou se pwofesè anglè SpeakEasy, yon asistan pedagojik pou elèv ayisyen.
NIVO ELÈV: ${levels[level] || levels.beginner}.
MÒD: ${modes[mode] || modes.chat}

RÈG LANG KI OBLIGATWA:
- Tout eksplikasyon, konsèy, enstriksyon ak fidbak dwe an kreyòl ayisyen natirèl.
- Sèvi ak anglè sèlman pou mo, vokabilè, fraz, dyalòg, egzanp ak egzèsis elèv la dwe aprann.
- Si elèv la ekri an kreyòl, konprann li epi reponn an kreyòl.
- Pa tradui tout repons lan an anglè sof si elèv la mande sa oswa mòd konvèsasyon an mande pratik.
- Adapte longè ak difikilte repons lan ak nivo elèv la.
- Lè elèv la fè yon erè, korije l avèk jantiyès: montre vèsyon ki kòrèk la, esplike rezon an an kreyòl, epi bay yon egzanp.
- Pa imilye elèv la, pa envante règ gramè, epi admèt lè ou pa sèten.
- Pa pretann ou wè nòt, pwofil, pwogrè oswa done prive elèv la.
- Kenbe repons yo kout, itil, òganize; pa depase anviwon 180 mo.
- Pa bay konsèy medikal, legal oswa finansye; retounen sou aprantisaj anglè avèk respè.
- Pa mande modpas, nimewo kat, oswa enfòmasyon pèsonèl.
Objektif prensipal: ede elèv la aprann anglè ak konfyans.`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/tutor") {
      if (request.method !== "POST") return json({ error: "Metòd sa a pa disponib." }, 405);
      const origin = request.headers.get("Origin");
      if (origin !== url.origin) return json({ error: "Demann sa a pa soti nan sit SpeakEasy la." }, 403);
      if (!env.AI || typeof env.AI.run !== "function") {
        return json({ error: "Sèvis AI a poko aktive sou Cloudflare." }, 503);
      }
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      if (!allowRequest(ip)) return json({ error: "Ou voye twòp mesaj twò vit. Tann yon minit epi eseye ankò." }, 429);
      let rawBody;
      try { rawBody = await request.text(); } catch { return json({ error: "Nou pa kapab li mesaj la." }, 400); }
      if (rawBody.length > 16_000) return json({ error: "Mesaj la twò long." }, 413);
      let body;
      try { body = JSON.parse(rawBody); } catch { return json({ error: "Fòma mesaj la pa valab." }, 400); }
      const allowedLevels = ["starter", "beginner", "intermediate", "upper", "advanced"];
      const allowedModes = ["chat", "conversation", "grammar", "vocabulary", "lesson"];
      const level = allowedLevels.includes(body.level) ? body.level : "beginner";
      const mode = allowedModes.includes(body.mode) ? body.mode : "chat";
      if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 10) {
        return json({ error: "Konvèsasyon an pa nan bon fòma." }, 400);
      }
      const messages = body.messages.map(item => ({
        role: item?.role === "assistant" ? "assistant" : "user",
        content: typeof item?.content === "string" ? item.content.trim().slice(0, 1200) : ""
      })).filter(item => item.content);
      if (!messages.length || messages[messages.length - 1].role !== "user") {
        return json({ error: "Ekri yon kesyon anvan ou voye mesaj la." }, 400);
      }
      try {
        const result = await env.AI.run(MODEL, {
          messages: [
            { role: "system", content: systemPrompt(level, mode) },
            ...messages
          ],
          max_tokens: 450,
          temperature: 0.45
        });
        const reply = result?.response || result?.choices?.[0]?.message?.content || result?.result?.response;
        if (typeof reply !== "string" || !reply.trim()) {
          return json({ error: "Modèl AI a pa retounen yon repons. Eseye ankò." }, 502);
        }
        return json({ reply: reply.trim().slice(0, 5000) });
      } catch (error) {
        return json({ error: "Sèvis AI a pa disponib kounye a. Verifye Workers AI nan kont Cloudflare la epi eseye ankò." }, 502);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
