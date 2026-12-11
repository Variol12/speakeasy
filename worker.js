const MODEL = "@cf/meta/llama-3.2-3b-instruct";
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 12;
const requestsByIp = new Map();
const SESSION_DAYS = 30;
// Cloudflare Workers WebCrypto currently caps PBKDF2 at 100,000 iterations.
const PASSWORD_ITERATIONS = 100000;
const SESSION_COOKIE = "se_session";
const BUILD_VERSION = "5717806";
const ADMIN_DASHBOARD_PATCH = "function adminPage(){\n if(!isAdminUser())return pageHead('ADMINISTRASYON','Zòn administratè','Ou bezwen otorizasyon administratè pou antre.')+'<section class=\"panel\"><p class=\"subtext\">Kont sa a pa gen dwa administratè.</p></section>';\n if(!adminDataCache){if(!adminLoading)loadAdminData();return pageHead('JERE PLATFÒM NAN','Tablodbò administratè','Ap chaje done elèv yo...')+'<section class=\"panel\"><p class=\"subtext\">Tanpri tann pandan n ap jwenn enfòmasyon yo.</p></section>'}\n const students=adminDataCache.students||[],totals=adminDataCache.totals||{},levels=totals.levels||[];\n const names={starter:'Starter',beginner:'Beginner',intermediate:'Intermediate',upper:'Upper-intermediate',advanced:'Advanced',unselected:'Pa chwazi'};\n const n=v=>Number(v||0);\n const stat=(label,value,note,icon)=>'<div class=\"stat admin-stat\"><div class=\"admin-stat-top\"><span>'+icon+'</span><span class=\"stathead\">'+label+'</span></div><strong>'+n(value).toLocaleString()+'</strong><small>'+note+'</small></div>';\n const levelRows=levels.map(x=>{const count=n(x.count),pct=students.length?Math.round(count/students.length*100):0;return '<div class=\"admin-level-row\"><div><b>'+tutorEscape(names[x.level]||x.level)+'</b><span>'+count+' elèv · '+pct+'%</span></div><div class=\"admin-level-track\"><i style=\"width:'+pct+'%\"></i></div></div>'}).join('');\n const cards=students.map(s=>{\n  const p=s.practice||{},completedIds=Array.isArray(s.completedLessonIds)?s.completedLessonIds:[],lessonProgress=CUR.map(level=>{const items=levelLessons(level.id),done=items.filter(item=>completedIds.includes(item.id)).length,pct=items.length?Math.round(done/items.length*100):0;return '<div class=\"admin-student-level\"><div><b>'+tutorEscape(level.name)+'</b><span>'+done+' / '+items.length+' lessons</span></div><div class=\"admin-level-track\"><i style=\"width:'+pct+'%\"></i></div></div>'}).join(''),programDates='<div class=\"admin-program-meta\"><span>Program started: <b>'+tutorEscape((s.programStartDate||'').slice(0,10)||'Not recorded')+'</b></span><span>Program completed: <b>'+tutorEscape((s.programCompletedAt||'').slice(0,10)||'Not completed')+'</b></span></div>',status=s.activeRecently?'<span class=\"admin-status recent\">Dènye mizajou nan 7 jou</span>':s.lastProgressUpdate?'<span class=\"admin-status quiet\">Pa gen mizajou resan</span>':'<span class=\"admin-status quiet\">Poko gen pwogrè sove</span>';\n  const history=(s.assessmentHistory||[]).map(a=>'<div class=\"admin-history-row\"><div><b>'+tutorEscape(a.type)+'</b><small>'+tutorEscape(a.level||'')+' · '+tutorEscape(a.date||'Dat pa disponib')+'</small></div><strong>'+(a.score===null?'—':a.score+(a.total===null?'':' / '+a.total))+'</strong></div>').join('');\n  const practiceRows=[['Listening',p.listening],['Reading',p.reading],['Writing',p.writing],['Speaking',p.speaking],['Grammar',p.grammar],['Other practice',p.otherPractice],['Daily practice',p.dailyPractice],['Pronunciation',p.pronunciation]];\n  return '<details class=\"admin-student-card\"><summary><div class=\"admin-student-main\"><div class=\"admin-student-avatar\">'+tutorEscape(initials(s.name||'Student'))+'</div><div class=\"admin-student-identity\"><b>'+tutorEscape(s.name||'Student')+'</b><small>'+tutorEscape(s.email||'')+'</small><div class=\"admin-student-meta\"><span>'+(names[s.level]||'Pa chwazi')+'</span><span>'+n(s.completed)+' lessons</span></div></div><div class=\"admin-student-right\">'+status+'<small>Enskri: '+tutorEscape((s.createdAt||'').slice(0,10)||'—')+'</small></div></div><span class=\"admin-expand\">View details⌄</span></summary><div class=\"admin-student-details\"><div class=\"admin-detail-grid\"><div><small>Lessons completed</small><b>'+n(s.completed)+'</b></div><div><small>Lesson quizzes passed</small><b>'+n(s.lessonQuizzesPassed)+'</b></div><div><small>Practice activities</small><b>'+n(s.practiceActivities)+'</b></div><div><small>Days with recorded practice</small><b>'+n(s.learningDays)+'</b></div><div><small>Vocabulary tests</small><b>'+n(s.vocabularyTests)+'</b></div><div><small>Level assessments</small><b>'+n(s.levelAssessments)+'</b></div><div><small>Levels passed</small><b>'+n(s.passedLevels)+'</b></div><div><small>Total learning actions</small><b>'+n(s.learningActions)+'</b></div></div><h3>Progress by English level</h3><div class=\"admin-student-level-list\">'+(lessonProgress||'<p class=\"admin-muted\">Curriculum level data is unavailable.</p>')+'</div>'+programDates+'<h3>Practice breakdown</h3><div class=\"admin-practice-grid\">'+practiceRows.map(([label,value])=>'<div><span>'+label+'</span><b>'+n(value)+'</b></div>').join('')+'</div><h3>Recent test results</h3>'+(history||'<p class=\"admin-muted\">No saved test results yet.</p>')+'<div class=\"admin-last-update\">Last saved progress: <b>'+tutorEscape(s.lastProgressUpdate||'No progress update recorded')+'</b></div></div></details>';\n }).join('');\n return pageHead('JERE PLATFÒM NAN','Admin Dashboard','Monitor student registration, learning progress, and engagement.','<button class=\"btn secondary\" onclick=\"adminDataCache=null;loadAdminData()\">Refresh dashboard ↻</button>')\n +'<div class=\"grid stats adminstats admin-overview\">'+stat('Registered students',totals.students,'All student accounts','👥')+stat('Updated in last 7 days',totals.activeRecently,'Based on saved learning progress','🟢')+stat('No recent progress',totals.noRecentProgress,'No progress update in 7+ days or none saved','⏳')+stat('Lessons completed',totals.completedLessons,'Across all student accounts','📘')+stat('Practice activities',totals.practiceActivities,'Listening, reading, writing, speaking and more','🎯')+stat('Lesson quizzes passed',totals.lessonQuizzesPassed,'Recorded successful lesson quizzes','✓')+'</div>'\n +'<div class=\"admin-overview-grid\"><section class=\"panel admin-panel\"><div class=\"panelhead\"><h2>Student levels</h2><span class=\"admin-muted\">'+students.length+' students</span></div>'+(levelRows||'<p class=\"admin-muted\">No level data yet.</p>')+'</section><section class=\"panel admin-panel\"><div class=\"panelhead\"><h2>Platform engagement</h2></div><div class=\"admin-engagement-row\"><span>Total recorded learning actions</span><b>'+n(totals.learningActions).toLocaleString()+'</b></div><div class=\"admin-engagement-row\"><span>Practice activities completed</span><b>'+n(totals.practiceActivities).toLocaleString()+'</b></div><div class=\"admin-engagement-row\"><span>Successful lesson quizzes</span><b>'+n(totals.lessonQuizzesPassed).toLocaleString()+'</b></div><p class=\"admin-muted\">Counts are calculated from the learning data students have synced to their accounts.</p></section></div>'\n +'<section class=\"panel admin-students-panel\"><div class=\"panelhead\"><div><h2>All students</h2><p class=\"admin-muted\">Open a student to see their individual progress and test history.</p></div><span class=\"pill\">'+students.length+' accounts</span></div><div class=\"field\"><label>SEARCH STUDENTS</label><input id=\"adminStudentSearch\" placeholder=\"Search by name or email...\" oninput=\"filterAdminStudents()\"></div><div id=\"adminStudentRows\" class=\"admin-student-list\">'+(cards||'<p class=\"admin-muted\">No student accounts to display yet.</p>')+'</div></section>'\n +'<p class=\"admin-data-note\">Privacy and accuracy: “Updated in last 7 days” is based on the last saved learning-data update, not a verified sign-in timestamp. Quiz scores appear only where the student activity has saved a score.</p>'\n +'<section class=\"panel\" style=\"margin-top:24px;text-align:center\"><button class=\"btn secondary\" style=\"width:100%;max-width:320px\" onclick=\"logout()\">Sign out</button></section>';\n}\nfunction filterAdminStudents(){const q=($('adminStudentSearch')?.value||'').trim().toLowerCase();document.querySelectorAll('#adminStudentRows .admin-student-card').forEach(card=>card.style.display=card.textContent.toLowerCase().includes(q)?'':'none')}\n\n";
const ADMIN_DASHBOARD_CSS = ".adminstats{grid-template-columns:repeat(3,1fr)}.admin-overview{grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}.admin-stat-top{display:flex;align-items:center;gap:9px}.admin-stat-top>span:first-child{font-size:18px}.admin-overview-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:18px}.admin-panel{min-width:0}.admin-level-row{margin:15px 0}.admin-level-row>div:first-child{display:flex;justify-content:space-between;gap:10px;font-size:12px;margin-bottom:8px}.admin-level-row>div:first-child span,.admin-muted{font-size:11px;color:var(--muted)}.admin-level-track{height:8px;border-radius:20px;background:var(--pale);overflow:hidden}.admin-level-track i{height:100%;display:block;background:var(--blue);border-radius:20px}.admin-engagement-row{display:flex;justify-content:space-between;gap:12px;padding:13px 0;border-bottom:1px solid var(--line);font-size:12px}.admin-engagement-row b{font-size:16px}.admin-students-panel{margin-top:18px}.admin-student-list{display:grid;gap:10px}.admin-student-card{border:1px solid var(--line);border-radius:14px;background:var(--paper);overflow:hidden}.admin-student-card summary{list-style:none;cursor:pointer;padding:14px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}.admin-student-card summary::-webkit-details-marker{display:none}.admin-student-main{display:flex;align-items:center;gap:11px;flex:1;min-width:230px}.admin-student-avatar{width:40px;height:40px;border-radius:13px;background:var(--pale);color:var(--blue);display:grid;place-items:center;font-weight:800;flex-shrink:0}.admin-student-identity{min-width:0}.admin-student-identity>b{display:block;font-size:13px}.admin-student-identity>small{display:block;font-size:11px;color:var(--muted);overflow-wrap:anywhere}.admin-student-meta{display:flex;gap:9px;flex-wrap:wrap;margin-top:6px;font-size:10px;color:var(--muted)}.admin-student-right{margin-left:auto;display:flex;align-items:flex-end;flex-direction:column;gap:6px}.admin-student-right>small{font-size:10px;color:var(--muted)}.admin-status{font-size:10px;font-weight:800;padding:5px 8px;border-radius:20px}.admin-status.recent{color:#16835e;background:#e6f7ef}.admin-status.quiet{color:#8a641e;background:#fff4dd}.admin-expand{font-size:10px;color:var(--blue);font-weight:800;white-space:nowrap}.admin-student-details{padding:15px;border-top:1px solid var(--line);background:var(--bg)}.admin-detail-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}.admin-detail-grid>div{padding:11px;border:1px solid var(--line);border-radius:10px;background:var(--paper)}.admin-detail-grid small{display:block;font-size:10px;color:var(--muted);line-height:1.4}.admin-detail-grid b{display:block;font-size:18px;margin-top:4px}.admin-student-details h3{font-size:12px;margin:18px 0 9px}.admin-practice-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.admin-practice-grid>div{display:flex;justify-content:space-between;gap:6px;padding:10px;border-radius:9px;background:var(--paper);border:1px solid var(--line);font-size:10px}.admin-history-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--line)}.admin-history-row b{display:block;font-size:11px}.admin-history-row small{display:block;color:var(--muted);font-size:10px;margin-top:3px}.admin-history-row>strong{font-size:13px}.admin-last-update{font-size:10px;color:var(--muted);margin-top:16px}.admin-data-note{font-size:10px;color:var(--muted);line-height:1.6;margin:12px 2px}.admin-student-level-list{display:grid;gap:12px}.admin-student-level>div:first-child{display:flex;justify-content:space-between;gap:10px;margin-bottom:6px;font-size:10px}.admin-student-level>div:first-child span{color:var(--muted)}.admin-program-meta{display:flex;gap:20px;flex-wrap:wrap;margin-top:14px;font-size:10px;color:var(--muted)}.admin-program-meta b{color:var(--ink)}@media(max-width:760px){.admin-overview{grid-template-columns:repeat(2,minmax(0,1fr))}.admin-overview-grid{grid-template-columns:1fr}.admin-detail-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.admin-practice-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.admin-student-right{align-items:flex-start;margin-left:51px}.admin-student-card summary{align-items:flex-start}.admin-expand{margin-left:auto}}";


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
function base64UrlBytes(value){const n=value.replace(/-/g,"+").replace(/_/g,"/");const b=n+"=".repeat((4-n.length%4)%4);const s=atob(b);return Uint8Array.from(s,c=>c.charCodeAt(0))}
function decodeJwtPart(value){return JSON.parse(new TextDecoder().decode(base64UrlBytes(value)))}
async function verifyGoogleIdToken(token,clientId){
 if(typeof token!=="string"||token.length>10000)throw new Error("Invalid credential");const p=token.split(".");if(p.length!==3)throw new Error("Invalid credential");
 const h=decodeJwtPart(p[0]),c=decodeJwtPart(p[1]),now=Math.floor(Date.now()/1000);
 if(h.alg!=="RS256"||typeof h.kid!=="string"||!["accounts.google.com","https://accounts.google.com"].includes(c.iss)||c.aud!==clientId||!c.sub||c.exp<=now||(c.iat&&c.iat>now+120)||c.email_verified!==true||typeof c.email!=="string"||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email))throw new Error("Google claims invalid");
 const r=await fetch("https://www.googleapis.com/oauth2/v3/certs",{cf:{cacheTtl:300,cacheEverything:true}});if(!r.ok)throw new Error("Google verification unavailable");const set=await r.json(),j=(set.keys||[]).find(x=>x.kid===h.kid&&x.alg==="RS256"&&x.use==="sig");if(!j)throw new Error("Google key missing");
 const k=await crypto.subtle.importKey("jwk",j,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);if(!await crypto.subtle.verify("RSASSA-PKCS1-v1_5",k,base64UrlBytes(p[2]),new TextEncoder().encode(p[0]+"."+p[1])))throw new Error("Google signature invalid");
 return{sub:c.sub,email:c.email.trim().toLowerCase(),name:typeof c.name==="string"?c.name.trim().slice(0,80):""};
}

function isTranzakAmount500(value) {
  return typeof value === "number" ? value === 500 : typeof value === "string" && /^500(?:\.0{1,2})?$/.test(value.trim());
}
async function tranzakWebhookSignature(secret, rawBody) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(rawBody));
  return bytesToHex(new Uint8Array(signature));
}
async function grantTranzakPayment(env, data) {
  if (!data || typeof data.transaction_id !== "string" || typeof data.reference !== "string") return false;
  if (data.status !== "completed" || !isTranzakAmount500(data.amount) || data.currency !== "HTG") return false;
  const method = String(data.payment_method || "").toLowerCase();
  if (!["moncash", "natcash"].includes(method)) return false;
  const now = Math.floor(Date.now() / 1000);
  const nowIso = new Date().toISOString();
  const payment = await env.DB.prepare("SELECT amount, currency, payment_method FROM payments WHERE transaction_id = ? AND reference = ? LIMIT 1").bind(data.transaction_id, data.reference).first();
  if (!payment || payment.amount !== 500 || payment.currency !== "HTG" || payment.payment_method !== method) return false;
  const results = await env.DB.batch([
    env.DB.prepare("UPDATE payments SET status = 'completed', paid_at = ?, subscription_granted_at = ?, updated_at = datetime('now') WHERE transaction_id = ? AND reference = ? AND status IN ('pending','processing') AND subscription_granted_at IS NULL").bind(nowIso, nowIso, data.transaction_id, data.reference),
    env.DB.prepare("INSERT INTO subscriptions (student_id, status, starts_at, expires_at, updated_at) SELECT student_id, 'active', CASE WHEN COALESCE((SELECT expires_at FROM subscriptions WHERE student_id = payments.student_id), 0) > ? THEN (SELECT starts_at FROM subscriptions WHERE student_id = payments.student_id) ELSE ? END, CASE WHEN COALESCE((SELECT expires_at FROM subscriptions WHERE student_id = payments.student_id), 0) > ? THEN (SELECT expires_at FROM subscriptions WHERE student_id = payments.student_id) + 2592000 ELSE ? + 2592000 END, datetime('now') FROM payments WHERE transaction_id = ? AND reference = ? AND subscription_granted_at = ? AND changes() = 1 ON CONFLICT(student_id) DO UPDATE SET status = 'active', starts_at = excluded.starts_at, expires_at = excluded.expires_at, updated_at = datetime('now')").bind(now, now, now, now, data.transaction_id, data.reference, nowIso)
  ]);
  return !!results?.[0]?.meta && results[0].meta.changes === 1;
}
async function handleTranzakWebhook(request, env) {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!env.DB || typeof env.TRANZAK_WEBHOOK_SECRET !== "string" || !env.TRANZAK_WEBHOOK_SECRET) return json({ error: "Webhook is not configured" }, 503);
  const rawBody = await request.text();
  if (rawBody.length > 32000) return json({ error: "Payload too large" }, 413);
  const signature = request.headers.get("X-Tranzak-Signature") || "";
  const expected = await tranzakWebhookSignature(env.TRANZAK_WEBHOOK_SECRET, rawBody);
  if (!constantTimeEqual(signature.toLowerCase(), expected)) return json({ error: "Invalid signature" }, 403);
  let event;
  try { event = JSON.parse(rawBody); } catch { return json({ error: "Invalid JSON" }, 400); }
  const eventName = request.headers.get("X-Tranzak-Event") || event.event;
  const data = event.data;
  if (!data || typeof data !== "object") return json({ received: true, ignored: true });
  if (eventName === "payment.success" && event.event === "payment.success") await grantTranzakPayment(env, data);
  else if (eventName === "payment.failed" && event.event === "payment.failed" && typeof data.transaction_id === "string") {
    await env.DB.prepare("UPDATE payments SET status = 'failed', updated_at = datetime('now') WHERE transaction_id = ? AND reference = ? AND status IN ('pending','processing')").bind(data.transaction_id, String(data.reference || "")).run();
  }
  return json({ received: true });
}

async function handleAccountApi(request, env, url) {
  const path = url.pathname;
  if (!path.startsWith("/api/auth/") && path !== "/api/student/data" && path !== "/api/admin/data" && path !== "/api/student/profile" && path !== "/api/student/subscription" && path !== "/api/payments/tranzak/create" && path !== "/api/payments/tranzak/refresh" && path !== "/api/community/chat" && path !== "/api/speakeasy/updates") return null;
  if (!env.DB) return json({ error: "Sèvis kont yo poko konekte ak baz done D1 la." }, 503);
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";


  if (path === "/api/community/chat" && (request.method === "GET" || request.method === "POST")) {
    const student = await getSessionStudent(request, env);
    if (!student) return json({ error: "Please sign in to join the student community." }, 401);
    if (request.method === "GET") {
      const rows = await env.DB.prepare("SELECT m.id, m.student_id, s.name, s.selected_level, m.message, m.created_at FROM community_messages m JOIN students s ON s.id = m.student_id ORDER BY m.id DESC LIMIT 80").all();
      const messages = (rows.results || []).reverse().map(row => ({ id: row.id, studentId: row.student_id, name: row.name, level: row.selected_level || "starter", message: row.message, createdAt: row.created_at }));
      return json({ messages });
    }
    if (!validOrigin(request, url)) return json({ error: "This request did not come from SpeakEasy." }, 403);
    if (!allowRequest("community:" + ip)) return json({ error: "You're sending messages too quickly. Please wait a moment." }, 429);
    let body; try { body = await request.json(); } catch { return json({ error: "Invalid message format." }, 400); }
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    if (!message) return json({ error: "Write a message before sending." }, 400);
    if (message.length > 1000) return json({ error: "Messages must be 1,000 characters or fewer." }, 400);
    const result = await env.DB.prepare("INSERT INTO community_messages (student_id, message) VALUES (?, ?)").bind(student.id, message).run();
    return json({ success: true, id: result.meta?.last_row_id || null }, 201);
  }


  if (path === "/api/speakeasy/updates") {
    const student = await getSessionStudent(request, env);
    if (!student) return json({ error: "Please sign in to view SpeakEasy Updates." }, 401);
    const adminEmail = typeof env.ADMIN_EMAIL === "string" ? env.ADMIN_EMAIL.trim().toLowerCase() : "";
    const isAdmin = !!adminEmail && student.email.toLowerCase() === adminEmail;
    if (request.method === "GET") {
      const rows = await env.DB.prepare("SELECT id, title, message, category, created_at FROM speakeasy_updates ORDER BY id DESC LIMIT 100").all();
      return json({ updates: (rows.results || []).map(row => ({ id: row.id, title: row.title, message: row.message, category: row.category, createdAt: row.created_at })) });
    }
    if (!isAdmin) return json({ error: "Only the SpeakEasy administrator can manage official updates." }, 403);
    if (!validOrigin(request, url)) return json({ error: "This request did not come from SpeakEasy." }, 403);
    if (!allowRequest("updates:" + ip)) return json({ error: "Please wait a moment before trying again." }, 429);
    let body; try { body = await request.json(); } catch { return json({ error: "Invalid request format." }, 400); }
    if (request.method === "POST") {
      const title = typeof body?.title === "string" ? body.title.trim().slice(0, 100) : "";
      const message = typeof body?.message === "string" ? body.message.trim().slice(0, 3000) : "";
      const category = ["announcement", "congratulations", "app_update"].includes(body?.category) ? body.category : "announcement";
      if (title.length < 3 || !message) return json({ error: "Add a title and a message before publishing." }, 400);
      const result = await env.DB.prepare("INSERT INTO speakeasy_updates (title, message, category, created_by) VALUES (?, ?, ?, ?)").bind(title, message, category, student.id).run();
      return json({ success: true, id: result.meta?.last_row_id || null }, 201);
    }
    if (request.method === "DELETE") {
      const id = Number(body?.id);
      if (!Number.isSafeInteger(id) || id < 1) return json({ error: "Invalid update ID." }, 400);
      const result = await env.DB.prepare("DELETE FROM speakeasy_updates WHERE id = ?").bind(id).run();
      if (!result.meta?.changes) return json({ error: "That update could not be found." }, 404);
      return json({ success: true });
    }
    return json({ error: "Method not allowed." }, 405);
  }

  if (path === "/api/student/subscription" && request.method === "GET") {
    const student = await getSessionStudent(request, env);
    if (!student) return json({ error: "Ou dwe konekte ankò." }, 401);
    const row = await env.DB.prepare("SELECT status, starts_at, expires_at FROM subscriptions WHERE student_id = ? LIMIT 1").bind(student.id).first();
    const now = Math.floor(Date.now() / 1000);
    const active = !!row && row.status === "active" && row.expires_at > now;
    return json({ active, status: active ? "active" : row ? "expired" : "free", startsAt: row?.starts_at || null, expiresAt: row?.expires_at || null, price: 500, currency: "HTG", durationDays: 30 });
  }
  if (path === "/api/payments/tranzak/create" && request.method === "POST") {
    if (!validOrigin(request, url)) return json({ error: "Demann sa a pa soti nan sit SpeakEasy la." }, 403);
    if (!allowRequest("payment:" + ip)) return json({ error: "Twòp tantativ peman. Tann yon minit epi eseye ankò." }, 429);
    const student = await getSessionStudent(request, env);
    if (!student) return json({ error: "Ou dwe konekte ankò." }, 401);
    if (typeof env.TRANZAK_API_KEY !== "string" || !env.TRANZAK_API_KEY.trim()) return json({ error: "Tranzak poko konfigire sou sèvè SpeakEasy la." }, 503);
    let body; try { body = await request.json(); } catch { return json({ error: "Fòma demann lan pa valab." }, 400); }
    const method = body?.method === "natcash" ? "natcash" : body?.method === "moncash" ? "moncash" : "";
    if (!method) return json({ error: "Chwazi MonCash oswa NatCash." }, 400);
    const reference = "SE-" + student.id.slice(0, 8) + "-" + Date.now() + "-" + randomHex(4);
    try {
      const response = await fetch("https://api.tranzak.co/api/gateway/v1/payments", {
        method: "POST",
        headers: { "X-Api-Key": env.TRANZAK_API_KEY.trim(), "Content-Type": "application/json" },
        body: JSON.stringify({ amount: 500, currency: "HTG", payment_method: method, customer_name: student.name, customer_email: student.email, reference, description: "SpeakEasy monthly English learning subscription" })
      });
      const providerResponse = await response.json();
      if (!response.ok || providerResponse?.success === false || typeof providerResponse?.transaction_id !== "string" || typeof providerResponse?.payment_url !== "string" || !providerResponse.payment_url.startsWith("https://")) {
        console.error("Tranzak payment creation rejected:", { status: response.status, error: providerResponse?.error || "invalid_response" });
        return json({ error: providerResponse?.message || "Tranzak pa t kapab kreye peman an. Eseye ankò." }, 502);
      }
      if (!isTranzakAmount500(providerResponse.amount) || providerResponse.currency !== "HTG") return json({ error: "Montan oswa lajan Tranzak retounen an pa koresponn." }, 502);
      await env.DB.prepare("INSERT INTO payments (id, student_id, reference, transaction_id, amount, currency, payment_method, status, payment_url) VALUES (?, ?, ?, ?, 500, 'HTG', ?, 'processing', ?)").bind(crypto.randomUUID(), student.id, reference, providerResponse.transaction_id, method, providerResponse.payment_url).run();
      const testMode = providerResponse.test_mode === true || providerResponse.simulated === true;
      let paymentStatus = providerResponse.status || "processing";
      if (method === "moncash" && testMode) {
        try {
          const endpoint = "https://api.tranzak.co/api/gateway/v1/payments/" + encodeURIComponent(providerResponse.transaction_id) + "/verify";
          const verifyResponse = await fetch(endpoint, { method: "POST", headers: { "X-Api-Key": env.TRANZAK_API_KEY.trim(), "Accept": "application/json" } });
          const verifyResult = await verifyResponse.json();
          const verified = verifyResult?.data || verifyResult;
          if (verifyResponse.ok && typeof verified?.status === "string") {
            paymentStatus = verified.status;
            if (verified.status === "completed") {
              const paymentData = {
                ...providerResponse, ...verified,
                transaction_id: providerResponse.transaction_id,
                reference: verified.reference || providerResponse.reference || reference,
                payment_method: verified.payment_method || providerResponse.payment_method || method,
                amount: verified.amount ?? providerResponse.amount ?? "500.00",
                currency: verified.currency || providerResponse.currency || "HTG"
              };
              const granted = await grantTranzakPayment(env, paymentData);
              if (!granted) console.error("Tranzak sandbox payment completed but subscription grant needs reconciliation.");
            }
          } else {
            console.warn("Tranzak MonCash sandbox verification is still pending:", { status: verifyResponse.status, error: verifyResult?.error || "verification_unavailable" });
          }
        } catch (verifyError) {
          console.warn("Tranzak MonCash sandbox verification failed:", verifyError?.message || String(verifyError));
        }
        // The MonCash sandbox URL is intentionally non-functional. Return students to SpeakEasy;
        // the app will refresh the server-side subscription status when the page reloads.
        return json({ success: true, paymentUrl: new URL("/", url).toString(), transactionId: providerResponse.transaction_id, reference, testMode: true, simulated: true, status: paymentStatus });
      }
      return json({ success: true, paymentUrl: providerResponse.payment_url, transactionId: providerResponse.transaction_id, reference, testMode, simulated: providerResponse.simulated === true, status: paymentStatus });
    } catch (error) {
      console.error("SpeakEasy Tranzak payment creation failed:", error?.message || String(error));
      return json({ error: "Nou pa t kapab konekte ak Tranzak. Eseye ankò." }, 502);
    }
  }
  if (path === "/api/payments/tranzak/refresh" && request.method === "POST") {
    if (!validOrigin(request, url)) return json({ error: "Demann sa a pa soti nan sit SpeakEasy la." }, 403);
    const student = await getSessionStudent(request, env);
    if (!student) return json({ error: "Ou dwe konekte ankò." }, 401);
    if (typeof env.TRANZAK_API_KEY !== "string" || !env.TRANZAK_API_KEY.trim()) return json({ error: "Tranzak poko konfigire sou sèvè SpeakEasy la." }, 503);
    const pending = await env.DB.prepare("SELECT transaction_id, payment_method FROM payments WHERE student_id = ? AND status IN ('pending','processing') ORDER BY created_at DESC LIMIT 1").bind(student.id).first();
    if (pending) {
      try {
        const apiHeaders = { "X-Api-Key": env.TRANZAK_API_KEY.trim(), "Accept": "application/json" };
        const paymentEndpoint = "https://api.tranzak.co/api/gateway/v1/payments/" + encodeURIComponent(pending.transaction_id);
        let response = await fetch(paymentEndpoint, { headers: apiHeaders });
        let result = await response.json();
        let data = result?.data || result;
        // Tranzak's MonCash sandbox payment_url is intentionally non-functional.
        // The documented sandbox flow completes MonCash through POST /payments/{id}/verify.
        if (response.ok && (data?.status === "pending" || data?.status === "processing")) {
          const verifyResponse = await fetch(paymentEndpoint + "/verify", { method: "POST", headers: apiHeaders });
          const verifyResult = await verifyResponse.json();
          const verifiedData = verifyResult?.data || verifyResult;
          if (verifyResponse.ok && verifiedData && typeof verifiedData.status === "string") {
            data = { ...data, ...verifiedData };
            response = verifyResponse;
          } else {
            console.warn("Tranzak payment verification did not complete:", { status: verifyResponse.status, error: verifyResult?.error || "verification_unavailable" });
          }
        }
        if (response.ok && data?.status === "completed") await grantTranzakPayment(env, data);
        else if (data?.status === "failed") await env.DB.prepare("UPDATE payments SET status = 'failed', updated_at = datetime('now') WHERE transaction_id = ? AND status IN ('pending','processing')").bind(pending.transaction_id).run();
      } catch (error) { console.warn("SpeakEasy Tranzak status refresh failed:", error?.message || String(error)); }
    }
    const row = await env.DB.prepare("SELECT status, starts_at, expires_at FROM subscriptions WHERE student_id = ? LIMIT 1").bind(student.id).first();
    const latestPayment = await env.DB.prepare("SELECT status FROM payments WHERE student_id = ? ORDER BY created_at DESC LIMIT 1").bind(student.id).first();
    const now = Math.floor(Date.now() / 1000);
    const active = !!row && row.status === "active" && row.expires_at > now;
    return json({ active, status: active ? "active" : row ? "expired" : "free", paymentStatus: latestPayment?.status || "none", startsAt: row?.starts_at || null, expiresAt: row?.expires_at || null });
  }

  if (path === "/api/auth/google/config" && request.method === "GET") return json({clientId:typeof env.GOOGLE_CLIENT_ID==="string"?env.GOOGLE_CLIENT_ID.trim():""});
  if (path === "/api/auth/google" && request.method === "POST") {
    if(!validOrigin(request,url))return json({error:"Demann sa a pa soti nan sit SpeakEasy la."},403);
    if(!allowRequest("google:"+ip))return json({error:"Twòp tantativ. Tann yon minit epi eseye ankò."},429);
    if(typeof env.GOOGLE_CLIENT_ID!=="string"||!env.GOOGLE_CLIENT_ID.trim())return json({error:"Google Sign-In poko konfigire sou SpeakEasy."},503);
    let body;try{body=await request.json()}catch{return json({error:"Fòma demann lan pa valab."},400)}
    let who;try{who=await verifyGoogleIdToken(body.credential,env.GOOGLE_CLIENT_ID.trim())}catch(e){console.warn("Google verification failed:",e?.message||String(e));return json({error:"Nou pa t kapab verifye kont Google sa a. Eseye ankò."},401)}
    const linked=await env.DB.prepare("SELECT id,name,email,selected_level FROM students WHERE google_sub=? LIMIT 1").bind(who.sub).first();
    if(linked){const t=await createSession(env,linked.id);return json({student:publicStudent(linked,env),created:false},200,{"set-cookie":sessionCookie(t)})}
    const emailRow=await env.DB.prepare("SELECT id FROM students WHERE email=? COLLATE NOCASE LIMIT 1").bind(who.email).first();
    if(emailRow)return json({error:"Gen yon kont SpeakEasy ki deja sèvi ak imèl sa a. Konekte ak modpas kont ou an premye; pwogrè ou yo ap rete an sekirite."},409);
    const id=crypto.randomUUID(),salt=randomHex(16),hash=randomHex(32),token=randomHex(32),tokenHash=await sha256Hex(token),expires=Math.floor(Date.now()/1000)+SESSION_DAYS*86400;
    try{await env.DB.batch([env.DB.prepare("INSERT INTO students (id,name,email,password_hash,password_salt,google_sub) VALUES (?,?,?,?,?,?)").bind(id,who.name||who.email.split("@")[0],who.email,hash,salt,who.sub),env.DB.prepare("INSERT INTO sessions (id,student_id,token_hash,expires_at) VALUES (?,?,?,?)").bind(crypto.randomUUID(),id,tokenHash,expires)])}catch(e){console.error("Google account create failed:",e);return json({error:"Nou pa t kapab kreye kont Google la kounye a. Eseye ankò."},503)}
    return json({student:publicStudent({id,name:who.name||who.email.split("@")[0],email:who.email,selected_level:null},env),created:true},201,{"set-cookie":sessionCookie(token)});
  }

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
    const adminEmail = typeof env.ADMIN_EMAIL === "string" ? env.ADMIN_EMAIL.trim().toLowerCase() : "";
    if (adminEmail && email === adminEmail) return json({ error: "Adrès administratè a rezève. Konekte nan kont administratè a olye ou kreye yon kont elèv." }, 403);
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

  if (path === "/api/auth/password" && request.method === "POST") {
    if (!validOrigin(request, url)) return json({ error: "This request did not come from SpeakEasy." }, 403);
    const student = await getSessionStudent(request, env);
    if (!student) return json({ error: "Your session has expired. Please sign in again." }, 401);
    let body; try { body = await request.json(); } catch { return json({ error: "Invalid request format." }, 400); }
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
    if (newPassword.length < 10 || newPassword.length > 128) return json({ error: "Your new password must contain 10 to 128 characters." }, 400);
    const row = await env.DB.prepare("SELECT password_hash, password_salt FROM students WHERE id = ?").bind(student.id).first();
    if (!row || !currentPassword || !constantTimeEqual(await passwordHash(currentPassword, row.password_salt), row.password_hash)) return json({ error: "Your current password is incorrect." }, 401);
    const salt = randomHex(16), hash = await passwordHash(newPassword, salt);
    await env.DB.prepare("UPDATE students SET password_hash = ?, password_salt = ?, updated_at = datetime('now') WHERE id = ?").bind(hash, salt, student.id).run();
    return json({ success: true });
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
    const rows = await env.DB.prepare("SELECT s.id, s.name, s.email, s.selected_level, s.created_at, COALESCE(d.data_json, '{}') AS data_json, d.updated_at AS data_updated_at FROM students s LEFT JOIN student_data d ON d.student_id = s.id ORDER BY s.created_at DESC").all();
    const now = Date.now(), recentCutoff = now - 7 * 86400000;
    const countItems = value => Array.isArray(value) ? value.length : value && typeof value === "object" ? Object.keys(value).length : 0;
    const safeArray = value => Array.isArray(value) ? value : [];
    const safeObject = value => value && typeof value === "object" && !Array.isArray(value) ? value : {};
    const countPassed = value => Object.values(safeObject(value)).filter(Boolean).length;
    const students = (rows.results || []).map(row => {
      let data = {};
      try { data = JSON.parse(row.data_json || "{}"); } catch {}
      const lastProgressUpdate = row.data_updated_at || null;
      const lastProgressMs = lastProgressUpdate ? Date.parse(lastProgressUpdate.replace(" ", "T") + "Z") : 0;
      const practice = {
        listening: countItems(data.listeningCompleted),
        reading: countItems(data.readingCompleted),
        writing: countItems(data.writingCompleted),
        speaking: countItems(data.voicePracticeCompleted),
        grammar: countItems(data.grammarCompleted),
        otherPractice: countItems(data.practiceCompleted),
        dailyPractice: countItems(data.dailyPracticeDone),
        pronunciation: countItems(data.pronunciationResults)
      };
      const practiceActivities = Object.values(practice).reduce((sum, value) => sum + value, 0);
      const completed = countItems(data.completed);
      const completedLessonIds = safeArray(data.completed).filter(id => typeof id === "string").slice(0, 2000);
      const lessonQuizzesPassed = countPassed(data.scores);
      const vocabularyTests = safeArray(data.vocabTestHistory);
      const levelAssessments = safeArray(data.levelAssessmentHistory);
      const passedLevels = Object.values(safeObject(data.levelAssessments)).filter(item => item && item.passed).length;
      const studyDates = new Set();
      for (const key of ["listeningDailyLog","readingDailyLog","writingDailyLog","practiceDailyLog"]) {
        for (const day of Object.keys(safeObject(data[key]))) if (/^\d{4}-\d{2}-\d{2}$/.test(day)) studyDates.add(day);
      }
      for (const day of safeArray(data.dailyPracticeDone)) if (typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day)) studyDates.add(day);
      const learningDays = studyDates.size;
      const learningActions = completed + practiceActivities + vocabularyTests.length + levelAssessments.length;
      const cleanHistory = (items, type) => items.slice(0, 8).map(item => ({
        type,
        level: typeof item?.level === "string" ? item.level : "",
        score: Number.isFinite(Number(item?.score)) ? Number(item.score) : null,
        total: Number.isFinite(Number(item?.total)) ? Number(item.total) : null,
        passed: typeof item?.passed === "boolean" ? item.passed : null,
        date: String(item?.completedAt || item?.date || "").slice(0, 40)
      }));
      const assessmentHistory = [
        ...cleanHistory(levelAssessments, "Level assessment"),
        ...cleanHistory(vocabularyTests, "Vocabulary test")
      ].sort((a,b) => String(b.date).localeCompare(String(a.date))).slice(0, 8);
      return {
        id: row.id, name: row.name, email: row.email,
        level: row.selected_level || data.selectedLevel || null,
        createdAt: row.created_at,
        completed, completedLessonIds, lessonQuizzesPassed, practice, practiceActivities,
        vocabularyTests: vocabularyTests.length,
        levelAssessments: levelAssessments.length,
        passedLevels, learningDays, learningActions,
        lastProgressUpdate,
        activeRecently: lastProgressMs >= recentCutoff,
        assessmentHistory,
        programStartDate: data.programStartDate || null,
        programCompletedAt: data.programCompletedAt || null
      };
    });
    const activeRecently = students.filter(item => item.activeRecently).length;
    const totalCompleted = students.reduce((sum,item) => sum + item.completed, 0);
    const totalPractice = students.reduce((sum,item) => sum + item.practiceActivities, 0);
    const totalQuizPasses = students.reduce((sum,item) => sum + item.lessonQuizzesPassed, 0);
    return json({
      totals: {
        students: totals?.students || 0,
        levels: levels.results || [],
        activeRecently,
        noRecentProgress: students.length - activeRecently,
        completedLessons: totalCompleted,
        practiceActivities: totalPractice,
        lessonQuizzesPassed: totalQuizPasses,
        learningActions: students.reduce((sum,item) => sum + item.learningActions, 0)
      },
      students
    });
  }

  if (path === "/api/student/profile" && request.method === "PUT") {
    if (!validOrigin(request, url)) return json({ error: "This request did not come from SpeakEasy." }, 403);
    const student = await getSessionStudent(request, env);
    if (!student) return json({ error: "Your session has expired. Please sign in again." }, 401);
    let body; try { body = await request.json(); } catch { return json({ error: "Invalid request format." }, 400); }
    const name = typeof body.name === "string" ? body.name.trim().slice(0,80) : "";
    if (name.length < 2) return json({ error: "Your full name must contain at least 2 characters." }, 400);
    let profilePicture;
    if (Object.prototype.hasOwnProperty.call(body, "profilePicture")) {
      profilePicture = body.profilePicture;
      if (typeof profilePicture !== "string" || !/^data:image\/(jpeg|png|webp);base64,/.test(profilePicture) || profilePicture.length > 300000) {
        return json({ error: "That profile photo is not valid or is too large. Choose a smaller image." }, 400);
      }
    }
    await env.DB.prepare("UPDATE students SET name = ?, updated_at = datetime('now') WHERE id = ?").bind(name, student.id).run();
    if (profilePicture !== undefined) {
      const row = await env.DB.prepare("SELECT data_json FROM student_data WHERE student_id = ?").bind(student.id).first();
      let data = {};
      try { data = row ? JSON.parse(row.data_json) : {}; } catch { data = {}; }
      data.profilePicture = profilePicture;
      const encoded = JSON.stringify(data);
      if (encoded.length > 500000) return json({ error: "Your saved learning data is too large for this photo. Choose a smaller image." }, 413);
      await env.DB.prepare(
        "INSERT INTO student_data (student_id, data_json, updated_at) VALUES (?, ?, COALESCE((SELECT created_at FROM students WHERE id = ?), datetime('now'))) ON CONFLICT(student_id) DO UPDATE SET data_json = excluded.data_json"
      ).bind(student.id, encoded, student.id).run();
    }
    return json({ success: true, name, photoSaved: profilePicture !== undefined });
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
    const allowed = ["completed","selectedLevel","scores","dailyPracticeDone","knownVocabulary","listeningCompleted","listeningDailyLog","grammarCompleted","readingCompleted","readingDailyLog","writingDrafts","writingCompleted","writingDailyLog","practiceCompleted","practiceDailyLog","voicePracticeCompleted","profilePicture","vocabTestHistory","learningEvents","personalDictionary","dailyGoal","studyReminderEnabled","pronunciationResults","teacherMessages","programStartDate","levelAssessments","levelAssessmentHistory","programCompletedAt","engagementLog"];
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
    if (url.pathname === "/api/payments/tranzak/webhook") {
      try { return await handleTranzakWebhook(request, env); }
      catch (error) { console.error("SpeakEasy Tranzak webhook processing failed:", error?.message || String(error)); return json({ error: "Webhook processing failed" }, 503); }
    }
    if (url.pathname === "/api/health" && request.method === "GET") {
      if (!env.DB) return json({ status: "error", build: BUILD_VERSION, database: "not_configured" }, 503);
      try {
        await env.DB.prepare("SELECT 1 AS ok").first();
        const tables = await env.DB.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('students','sessions','student_data','payments','subscriptions','community_messages')").all();
        const found = new Set((tables.results || []).map(row => row.name));
        const missing = ["students", "sessions", "student_data", "payments", "subscriptions", "community_messages"].filter(name => !found.has(name));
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
    if (request.method === "GET" && url.pathname === "/admin/") return Response.redirect(new URL("/admin", url), 308);
    const adminShell = request.method === "GET" && url.pathname === "/admin";
    const assetRequest = adminShell ? new Request(new URL("/", url), { method: "GET", headers: request.headers }) : request;
    const assetResponse = await env.ASSETS.fetch(assetRequest);
    if (request.method === "GET" && (adminShell || url.pathname === "/" || url.pathname === "/index.html") && (assetResponse.headers.get("content-type") || "").includes("text/html")) {
      let page = await assetResponse.text();
      const originalPage = page;
      const oldPaymentCheckout = "  window.location.assign(result.paymentUrl);";
      const newPaymentCheckout = [
        "  // MonCash test payments are simulated by Tranzak; its sandbox payment_url is intentionally inert.",
        "  if(method==='moncash'&&result.testMode){",
        "   const verify=await fetch('/api/payments/tranzak/refresh',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:'{}'});",
        "   const state=await verify.json();if(!verify.ok)throw new Error(state.error||'Could not verify the sandbox payment.');",
        "   if(state.active){const overlay=document.getElementById('freeTrialPaymentOverlay');if(overlay)overlay.remove();toast('Sandbox payment confirmed. Your 30-day subscription is active.');render();return;}",
        "   toast('MonCash sandbox payment was created. Confirmation is still pending; tap “I have paid — check status” to verify again.');",
        "   buttons.forEach(button=>button.disabled=false);return;",
        "  }",
        "  window.location.assign(result.paymentUrl);"
      ].join(String.fromCharCode(10));
      if (!page.includes("if(method==='moncash'&&result.testMode)") && page.includes(oldPaymentCheckout)) page = page.replace(oldPaymentCheckout, newPaymentCheckout);
      const paymentPatchApplied = page !== originalPage;
      const adminStart = page.indexOf("function adminPage(){");
      const nextFunction = page.indexOf("function addLesson()", adminStart);
      if (adminStart >= 0 && nextFunction > adminStart) {
        page = page.slice(0, adminStart) + ADMIN_DASHBOARD_PATCH + page.slice(nextFunction);
        page = page.replace("</head>", "<style>" + ADMIN_DASHBOARD_CSS + "</style></head>");
        const headers = new Headers(assetResponse.headers);
        headers.delete("content-length"); headers.delete("content-encoding"); headers.delete("etag");
        headers.set("cache-control", "no-store");
        headers.set("x-speakeasy-admin-patch", "active");
        if (paymentPatchApplied) headers.set("x-speakeasy-payment-patch", "active");
        return new Response(page, { status: assetResponse.status, statusText: assetResponse.statusText, headers });
      }
      console.error("SpeakEasy admin dashboard patch could not find the expected page markers.");
      if (paymentPatchApplied) {
        const headers = new Headers(assetResponse.headers);
        headers.delete("content-length"); headers.delete("content-encoding"); headers.delete("etag");
        headers.set("cache-control", "no-store, no-cache, must-revalidate");
        headers.set("pragma", "no-cache");
        headers.set("x-speakeasy-payment-patch", "active");
        return new Response(page, { status: assetResponse.status, statusText: assetResponse.statusText, headers });
      }
    }
    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html") && (assetResponse.headers.get("content-type") || "").includes("text/html")) {
      const headers = new Headers(assetResponse.headers);
      headers.delete("content-length"); headers.delete("content-encoding"); headers.delete("etag");
      headers.set("cache-control", "no-store, no-cache, must-revalidate");
      headers.set("pragma", "no-cache");
      return new Response(assetResponse.body, { status: assetResponse.status, statusText: assetResponse.statusText, headers });
    }
    return assetResponse;
  }
};
