const MODEL = "@cf/meta/llama-3.2-3b-instruct";
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 12;
const requestsByIp = new Map();
const SESSION_DAYS = 30;
// Cloudflare Workers WebCrypto currently caps PBKDF2 at 100,000 iterations.
const PASSWORD_ITERATIONS = 100000;
const SESSION_COOKIE = "se_session";
const BUILD_VERSION = "5717798";

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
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
function bytesToHex(bytes) { return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join(""); }
function randomHex(size = 32) { const bytes = new Uint8Array(size); crypto.getRandomValues(bytes); return bytesToHex(bytes); }
async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return bytesToHex(new Uint8Array(digest));
}
async function passwordHash(password, saltHex) {
  const salt = Uint8Array.from(saltHex.match(/.{2}/g), pair => parseInt(pair, 16));
  let stage = "importKey";
  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      { name: "PBKDF2" },
      false,
      ["deriveBits"]
    );
    stage = "deriveBits";
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations: PASSWORD_ITERATIONS, hash: "SHA-256" },
      key,
      256
    );
    return bytesToHex(new Uint8Array(bits));
  } catch (error) {
    console.error("SpeakEasy password hashing failure:", {
      stage,
      name: error?.name || "UnknownError",
      message: error?.message || String(error)
    });
    throw error;
  }
}
function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return mismatch === 0;
}
function cookieValue(request, name) {
  const raw = request.headers.get("Cookie") || "";
  for (const part of raw.split(";")) {
    const index = part.indexOf("=");
    if (index > -1 && part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return "";
}
function sessionCookie(token, maxAge = SESSION_DAYS * 86400) {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
function validOrigin(request, url) {
  const origin = request.headers.get("Origin");
  return !!origin && origin === url.origin;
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

async function getSessionStudent(request, env) {
  const token = cookieValue(request, SESSION_COOKIE);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const tokenHash = await sha256Hex(token);
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare(
    "SELECT students.id, students.name, students.email, students.selected_level, sessions.id AS session_id FROM sessions JOIN students ON students.id = sessions.student_id WHERE sessions.token_hash = ? AND sessions.expires_at > ? LIMIT 1"
  ).bind(tokenHash, now).first();
  return row || null;
}
async function createSession(env, studentId) {
  const token = randomHex(32);
  const tokenHash = await sha256Hex(token);
  const expires = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400;
  await env.DB.prepare("INSERT INTO sessions (id, student_id, token_hash, expires_at) VALUES (?, ?, ?, ?)")
    .bind(crypto.randomUUID(), studentId, tokenHash, expires).run();
  return token;
}
function publicStudent(row, env) {
  const adminEmail = typeof env.ADMIN_EMAIL === "string" ? env.ADMIN_EMAIL.trim().toLowerCase() : "";
  return { id: row.id, name: row.name, email: row.email, selectedLevel: row.selected_level || null, admin: !!adminEmail && row.email.toLowerCase() === adminEmail };
}
async function handleAccountApi(request, env, url) {
  const path = url.pathname;
  if (!path.startsWith("/api/auth/") && path !== "/api/student/data" && path !== "/api/admin/data") return null;
  if (!env.DB) return json({ error: "Sèvis kont yo poko konekte ak baz done D1 la." }, 503);
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";

  if (path === "/api/auth/register" && request.method === "POST") {
    if (!validOrigin(request, url)) return json({ error: "Demann sa a pa soti nan sit SpeakEasy la." }, 403);
    if (!allowRequest("register:" + ip)) return json({ error: "Twòp tantativ. Tann yon minit epi eseye ankò." }, 429);
    let body;
    try { body = await request.json(); } catch { return json({ error: "Fòma demann lan pa valab." }, 400); }
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (name.length < 2) return json({ error: "Antre non ou (omwen 2 karaktè)." }, 400);
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Antre yon adrès imèl ki valab." }, 400);
    if (password.length < 10 || password.length > 128) return json({ error: "Modpas la dwe gen ant 10 ak 128 karaktè." }, 400);
    const salt = randomHex(16);
    const hash = await passwordHash(password, salt);
    const id = crypto.randomUUID();
    const token = randomHex(32);
    const tokenHash = await sha256Hex(token);
    const expires = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400;
    try {
      // Create the student and session together so a failed session insert
      // cannot leave behind an account that the student cannot use.
      await env.DB.batch([
        env.DB.prepare("INSERT INTO students (id, name, email, password_hash, password_salt) VALUES (?, ?, ?, ?, ?)")
          .bind(id, name, email, hash, salt),
        env.DB.prepare("INSERT INTO sessions (id, student_id, token_hash, expires_at) VALUES (?, ?, ?, ?)")
          .bind(crypto.randomUUID(), id, tokenHash, expires)
      ]);
    } catch (error) {
      console.error("SpeakEasy registration database error:", error);
      try {
        const existing = await env.DB.prepare("SELECT id FROM students WHERE email = ? COLLATE NOCASE LIMIT 1").bind(email).first();
        if (existing) return json({ error: "Adrès imèl sa a deja gen yon kont. Eseye konekte pito." }, 409);
      } catch (checkError) {
        console.error("SpeakEasy registration diagnostic query failed:", checkError);
      }
      return json({ error: "Nou pa t kapab kreye kont lan paske baz done a rankontre yon erè. Tanpri eseye ankò pita." }, 503);
    }
    const student = publicStudent({ id, name, email, selected_level: null }, env);
    return json({ student }, 201, { "set-cookie": sessionCookie(token) });
  }

  if (path === "/api/auth/login" && request.method === "POST") {
    if (!validOrigin(request, url)) return json({ error: "Demann sa a pa soti nan sit SpeakEasy la." }, 403);
    if (!allowRequest("login:" + ip)) return json({ error: "Twòp tantativ. Tann yon minit epi eseye ankò." }, 429);
    let body;
    try { body = await request.json(); } catch { return json({ error: "Fòma demann lan pa valab." }, 400); }
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!email || !password || password.length > 128) return json({ error: "Imèl oswa modpas la pa kòrèk." }, 401);
    const row = await env.DB.prepare("SELECT id, name, email, password_hash, password_salt, selected_level FROM students WHERE email = ? COLLATE NOCASE LIMIT 1").bind(email).first();
    if (!row) return json({ error: "Imèl oswa modpas la pa kòrèk." }, 401);
    const candidate = await passwordHash(password, row.password_salt);
    if (!constantTimeEqual(candidate, row.password_hash)) return json({ error: "Imèl oswa modpas la pa kòrèk." }, 401);
    const token = await createSession(env, row.id);
    return json({ student: publicStudent(row, env) }, 200, { "set-cookie": sessionCookie(token) });
  }

  if (path === "/api/auth/logout" && request.method === "POST") {
    if (!validOrigin(request, url)) return json({ error: "Demann sa a pa soti nan sit SpeakEasy la." }, 403);
    const token = cookieValue(request, SESSION_COOKIE);
    if (token && /^[a-f0-9]{64}$/.test(token)) {
      const tokenHash = await sha256Hex(token);
      await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
    }
    return json({ success: true }, 200, { "set-cookie": sessionCookie("", 0) });
  }

  if (path === "/api/auth/me" && request.method === "GET") {
    const student = await getSessionStudent(request, env);
    if (!student) return json({ student: null }, 401);
    return json({ student: publicStudent(student, env) });
  }

  if (path === "/api/admin/data" && request.method === "GET") {
    const student = await getSessionStudent(request, env);
    if (!student) return json({ error: "Ou dwe konekte ankò." }, 401);
    const adminEmail = typeof env.ADMIN_EMAIL === "string" ? env.ADMIN_EMAIL.trim().toLowerCase() : "";
    if (!adminEmail || student.email.toLowerCase() !== adminEmail) return json({ error: "Ou pa gen otorizasyon administratè." }, 403);
    const totals = await env.DB.prepare("SELECT COUNT(*) AS students FROM students").first();
    const levels = await env.DB.prepare("SELECT COALESCE(selected_level, 'unselected') AS level, COUNT(*) AS count FROM students GROUP BY selected_level").all();
    const rows = await env.DB.prepare("SELECT s.id, s.name, s.email, s.selected_level, s.created_at, COALESCE(d.data_json, '{}') AS data_json FROM students s LEFT JOIN student_data d ON d.student_id = s.id ORDER BY s.created_at DESC LIMIT 500").all();
    const students = (rows.results || []).map(row => {
      let data = {};
      try { data = JSON.parse(row.data_json || "{}"); } catch {}
      return { id: row.id, name: row.name, email: row.email, level: row.selected_level || null, createdAt: row.created_at, completed: Array.isArray(data.completed) ? data.completed.length : 0 };
    });
    return json({ totals: { students: totals?.students || 0, levels: levels.results || [] }, students });
  }

  if (path === "/api/student/data" && (request.method === "GET" || request.method === "PUT")) {
    if (request.method === "PUT" && !validOrigin(request, url)) return json({ error: "Demann sa a pa soti nan sit SpeakEasy la." }, 403);
    const student = await getSessionStudent(request, env);
    if (!student) return json({ error: "Sesyon ou fini. Konekte ankò." }, 401);
    if (request.method === "GET") {
      const row = await env.DB.prepare("SELECT data_json, updated_at FROM student_data WHERE student_id = ?").bind(student.id).first();
      let data = {};
      try { data = row ? JSON.parse(row.data_json) : {}; } catch { data = {}; }
      return json({ data, updatedAt: row?.updated_at || null });
    }
    let body;
    try { body = await request.json(); } catch { return json({ error: "Done yo pa nan bon fòma." }, 400); }
    const data = body?.data;
    if (!data || typeof data !== "object" || Array.isArray(data)) return json({ error: "Done elèv la pa valab." }, 400);
    const allowed = ["completed","selectedLevel","scores","dailyPracticeDone","knownVocabulary","listeningCompleted","listeningDailyLog","grammarCompleted","readingCompleted","readingDailyLog","writingDrafts","writingCompleted","writingDailyLog","practiceCompleted","practiceDailyLog","voicePracticeCompleted","vocabTestHistory","learningEvents","personalDictionary","dailyGoal","studyReminderEnabled","pronunciationResults","teacherMessages","programStartDate","levelAssessments","levelAssessmentHistory","programCompletedAt"];
    const clean = {};
    for (const key of allowed) if (Object.prototype.hasOwnProperty.call(data, key)) clean[key] = data[key];
    const encoded = JSON.stringify(clean);
    if (encoded.length > 500000) return json({ error: "Done pwogrè yo twò gwo." }, 413);
    const selected = typeof clean.selectedLevel === "string" && ["starter","beginner","intermediate","upper","advanced"].includes(clean.selectedLevel) ? clean.selectedLevel : null;
    await env.DB.prepare(
      "INSERT INTO student_data (student_id, data_json, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(student_id) DO UPDATE SET data_json = excluded.data_json, updated_at = datetime('now')"
    ).bind(student.id, encoded).run();
    await env.DB.prepare("UPDATE students SET selected_level = ?, updated_at = datetime('now') WHERE id = ?").bind(selected, student.id).run();
    return json({ success: true, updatedAt: new Date().toISOString() });
  }
  return json({ error: "Wout sa a pa disponib." }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/health" && request.method === "GET") {
      if (!env.DB) return json({ status: "error", build: BUILD_VERSION, database: "not_configured" }, 503);
      try {
        await env.DB.prepare("SELECT 1 AS ok").first();
        const tables = await env.DB.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('students','sessions','student_data')").all();
        const found = new Set((tables.results || []).map(row => row.name));
        const missing = ["students", "sessions", "student_data"].filter(name => !found.has(name));
        if (missing.length) return json({ status: "error", build: BUILD_VERSION, database: "connected", missingTables: missing }, 503);
        await env.DB.prepare("SELECT id, name, email, password_hash, password_salt, selected_level FROM students LIMIT 0").all();
        await env.DB.prepare("SELECT id, student_id, token_hash, expires_at FROM sessions LIMIT 0").all();
        await env.DB.prepare("SELECT student_id, data_json, updated_at FROM student_data LIMIT 0").all();
        return json({ status: "ok", build: BUILD_VERSION, database: "connected", schema: "ready" });
      } catch (error) {
        console.error("SpeakEasy health check failed:", error);
        return json({ status: "error", build: BUILD_VERSION, database: "connected", schema: "invalid" }, 503);
      }
    }
    try {
      const accountResponse = await handleAccountApi(request, env, url);
      if (accountResponse) return accountResponse;
    } catch (error) {
      console.error("SpeakEasy account API failure:", error);
      if (url.pathname.startsWith("/api/")) {
        return json({ error: "Sèvis kont SpeakEasy la rankontre yon erè tanporè. Tanpri eseye ankò." }, 503);
      }
      throw error;
    }
    if (url.pathname === "/api/tutor") {
      if (request.method !== "POST") return json({ error: "Metòd sa a pa disponib." }, 405);
      const origin = request.headers.get("Origin");
      if (origin !== url.origin) return json({ error: "Demann sa a pa soti nan sit SpeakEasy la." }, 403);
      if (!env.AI || typeof env.AI.run !== "function") {
        return json({ error: "Sèvis AI a poko aktive sou Cloudflare." }, 503);
      }
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      if (!allowRequest("tutor:" + ip)) return json({ error: "Ou voye twòp mesaj twò vit. Tann yon minit epi eseye ankò." }, 429);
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
