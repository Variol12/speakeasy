import { Capacitor } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";
import { FCM } from "@capacitor-community/fcm";

let listenersReady = false;
let registeringStudent = "";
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
  const student = currentStudent();
  if (!Capacitor.isNativePlatform() || !student) return;
  if (lastRegisteredStudent === student.id || registeringStudent === student.id) return;
  registeringStudent = student.id;
  try {
    await setupListeners();
    let permission = await PushNotifications.checkPermissions();
    if (permission.receive === "prompt" || permission.receive === "prompt-with-rationale") {
      permission = await PushNotifications.requestPermissions();
    }
    if (permission.receive !== "granted") {
      lastRegisteredStudent = student.id;
      return;
    }

    if (Capacitor.getPlatform() === "android") {
      await PushNotifications.createChannel({
        id: "speakeasy_updates",
        name: "SpeakEasy notifications",
        description: "Announcements, group messages, and teacher replies",
        importance: 4,
        vibration: true
      }).catch(() => {});
    }

    await PushNotifications.register();
    lastRegisteredStudent = student.id;
  } catch (error) {
    // Avoid a permission or configuration retry loop; a fresh app launch can retry.
    lastRegisteredStudent = student.id;
    throw error;
  } finally {
    registeringStudent = "";
  }
}

async function unregisterSpeakEasyNativePush() {
  const student = currentStudent();
  const token = lastSavedToken;
  if (student && token) {
    await fetch("/api/push/native-token", {
      method: "DELETE",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token })
    }).catch(() => {});
  }
  lastSavedToken = "";
  lastRegisteredStudent = "";
  registeringStudent = "";
  await PushNotifications.unregister().catch(() => {});
}

window.SpeakEasyNativePush = {
  isNative: () => Capacitor.isNativePlatform(),
  register: registerSpeakEasyNativePush,
  unregister: unregisterSpeakEasyNativePush
};

// The hosted app restores the student session asynchronously. Register only after login.
const registrationTimer = window.setInterval(() => {
  if (!Capacitor.isNativePlatform()) {
    window.clearInterval(registrationTimer);
    return;
  }
  const student = currentStudent();
  if (!student || lastRegisteredStudent === student.id || registeringStudent === student.id) return;
  registerSpeakEasyNativePush().catch(error => {
    console.warn("SpeakEasy native push setup failed:", error?.message || String(error));
  });
}, 1500);
