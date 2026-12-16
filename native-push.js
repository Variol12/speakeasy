const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";

let cachedFirebaseAuth = null;

function base64UrlBytes(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/=/g, "").replaceAll("+", "-").replaceAll("/", "_");
}

function base64UrlText(value) {
  return base64UrlBytes(new TextEncoder().encode(value));
}

function privateKeyBytes(pem) {
  const clean = String(pem || "")
    .replace(/-----BEGIN PRIVATE KEY-----/g, "")
    .replace(/-----END PRIVATE KEY-----/g, "")
    .replaceAll("\n", "")
    .replaceAll("\r", "")
    .replaceAll(" ", "");
  const binary = atob(clean);
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

async function firebaseAuth(env) {
  if (!env.FIREBASE_SERVICE_ACCOUNT_JSON) throw new Error("Firebase service account is not configured.");
  const service = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON);
  if (!service.project_id || !service.client_email || !service.private_key) {
    throw new Error("Firebase service account JSON is incomplete.");
  }

  const now = Math.floor(Date.now() / 1000);
  if (cachedFirebaseAuth &&
      cachedFirebaseAuth.clientEmail === service.client_email &&
      cachedFirebaseAuth.expiresAt > now + 60) {
    return cachedFirebaseAuth;
  }

  const header = base64UrlText(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64UrlText(JSON.stringify({
    iss: service.client_email,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: TOKEN_ENDPOINT,
    iat: now,
    exp: now + 3600
  }));
  const unsigned = header + "." + claim;
  const signingKey = await crypto.subtle.importKey(
    "pkcs8",
    privateKeyBytes(service.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    signingKey,
    new TextEncoder().encode(unsigned)
  );
  const assertion = unsigned + "." + base64UrlBytes(new Uint8Array(signature));
  const response = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion
    })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.access_token) {
    throw new Error("Firebase OAuth token request failed with HTTP " + response.status + ".");
  }

  cachedFirebaseAuth = {
    accessToken: result.access_token,
    projectId: service.project_id,
    clientEmail: service.client_email,
    expiresAt: now + Number(result.expires_in || 3600)
  };
  return cachedFirebaseAuth;
}

export async function sendNativePush(env, payload, excludedStudentId = null, targetStudentId = null) {
  try {
    if (!env.FIREBASE_SERVICE_ACCOUNT_JSON) return { sent: 0, failed: 0, skipped: true };

    let sql = "SELECT token,student_id FROM native_push_tokens WHERE platform IN ('android','ios')";
    const params = [];
    if (targetStudentId) {
      sql += " AND student_id=?";
      params.push(targetStudentId);
    } else if (excludedStudentId) {
      sql += " AND student_id<>?";
      params.push(excludedStudentId);
    }
    sql += " LIMIT 1000";

    const rows = await env.DB.prepare(sql).bind(...params).all();
    const tokens = rows.results || [];
    if (!tokens.length) return { sent: 0, failed: 0, skipped: false };

    const auth = await firebaseAuth(env);
    const title = String(payload?.title || "SpeakEasy").slice(0, 80);
    const body = String(payload?.body || "Ou gen yon nouvo notifikasyon.").slice(0, 180);
    const url = typeof payload?.url === "string" && payload.url.startsWith("/") ? payload.url : "/";
    const tag = String(payload?.tag || "speakeasy").slice(0, 80);

    let sent = 0;
    let failed = 0;
    await Promise.all(tokens.map(async item => {
      try {
        const response = await fetch(
          "https://fcm.googleapis.com/v1/projects/" + encodeURIComponent(auth.projectId) + "/messages:send",
          {
            method: "POST",
            headers: {
              Authorization: "Bearer " + auth.accessToken,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              message: {
                token: item.token,
                notification: { title, body },
                data: { url, tag },
                android: {
                  priority: "HIGH",
                  notification: { channel_id: "speakeasy_updates", tag }
                },
                apns: {
                  headers: { "apns-priority": "10" },
                  payload: { aps: { sound: "default" } }
                }
              })
            }
          }
        );
        const result = await response.json().catch(() => ({}));
        if (response.ok) {
          sent++;
          return;
        }
        const details = Array.isArray(result?.error?.details) ? result.error.details : [];
        const unregistered = details.some(detail => detail?.errorCode === "UNREGISTERED");
        if (unregistered || response.status === 404) {
          await env.DB.prepare("DELETE FROM native_push_tokens WHERE token=?").bind(item.token).run();
        }
        failed++;
        console.warn("SpeakEasy FCM delivery failed:", response.status, result?.error?.status || "unknown");
      } catch (error) {
        failed++;
        console.warn("SpeakEasy FCM delivery error:", error?.message || String(error));
      }
    }));
    return { sent, failed, skipped: false };
  } catch (error) {
    console.error("SpeakEasy native push batch failed:", error?.message || String(error));
    return { sent: 0, failed: 1, skipped: false };
  }
}
