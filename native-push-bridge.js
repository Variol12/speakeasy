import { Capacitor } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";
import { FCM } from "@capacitor-community/fcm";

let listenersReady = false;
let permissionChecked = false;
let lastRegisteredStudent = "";
let lastSavedToken = "";

function currentStudent() {
  try {
    return typeof user !== "undefined" && user && user.id ? user : null;
  } catch {
    return null;
  }
}

async function saveNativeToken(token, platform) {
  const student = currentStudent();
  if (!student || !token || !["android", "ios"].includes(platform)) return;
  if (token === lastSavedToken && student.id === lastRegisteredStudent) return;
  const response = await fetch("/api/push/native-token", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, platform })
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "Could not register this device for notifications.");
  }
  lastSavedToken = token;
  lastRegisteredStudent = student.id;
}

async function savePlatformToken(tokenValue) {
  const platform = Capacitor.getPlatform();
  if (platform === "ios") {
    const result = await FCM.getToken();
    await saveNativeToken(result?.token, "ios");
    return;
  }
  if (platform === "android") await saveNativeToken(tokenValue, "android");
}

async function setupListeners() {
  if (listenersReady) return;
  listenersReady = true;

  await PushNotifications.addListener("registration", async token => {
    try {
      await savePlatformToken(token.value);
    } catch (error) {
      console.warn("SpeakEasy native token registration failed:", error?.message || String(error));
    }
  });

  await PushNotifications.addListener("registrationError", error => {
    console.warn("SpeakEasy push registration error:", error?.error || String(error));
  });

  await PushNotifications.addListener("pushNotificationActionPerformed", action => {
    const target = action?.notification?.data?.url;
    if (typeof target === "string" && target.startsWith("/")) window.location.assign(target);
  });

  await PushNotifications.addListener("pushNotificationReceived", notification => {
    const message = notification?.body || notification?.title || "Ou gen yon nouvo notifikasyon.";
    if (typeof toast === "function") toast(message);
  });

  await FCM.addListener("tokenReceived", async event => {
    try {
      await saveNativeToken(event?.token, "ios");
    } catch (error) {
      console.warn("SpeakEasy iOS FCM token refresh failed:", error?.message || String(error));
    }
  });
}

async function registerSpeakEasyNativePush() {
  if (!Capacitor.isNativePlatform() || !currentStudent()) return;
  await setupListeners();

  const student = currentStudent();
  if (!student) return;

  let permission = await PushNotifications.checkPermissions();
  if (permission.receive === "prompt" || permission.receive === "prompt-with-rationale") {
    permission = await PushNotifications.requestPermissions();
  }
  if (permission.receive !== "granted") return;

  if (Capacitor.getPlatform() === "android") {
    await PushNotifications.createChannel({
      id: "speakeasy_updates",
      name: "SpeakEasy notifications",
      description: "Announcements, group messages, and teacher replies",
      importance: 4,
      vibration: true
    }).catch(() => {});
  }

  if (permissionChecked && lastRegisteredStudent === student.id) return;
  permissionChecked = true;
  await PushNotifications.register();
}

window.SpeakEasyNativePush = {
  register: registerSpeakEasyNativePush
};

// The hosted app restores the student session asynchronously. Wait for that session,
// then register once without interfering with the website's browser notification flow.
const registrationTimer = window.setInterval(() => {
  if (!Capacitor.isNativePlatform()) {
    window.clearInterval(registrationTimer);
    return;
  }
  if (!currentStudent()) return;
  registerSpeakEasyNativePush().catch(error => {
    console.warn("SpeakEasy native push setup failed:", error?.message || String(error));
  });
  if (permissionChecked) window.clearInterval(registrationTimer);
}, 1500);
