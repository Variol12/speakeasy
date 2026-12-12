self.addEventListener("push", event => {
 let data = {}; try { data = event.data ? event.data.json() : {}; } catch {}
 const title = typeof data.title === "string" ? data.title.slice(0,80) : "SpeakEasy";
 event.waitUntil(self.registration.showNotification(title, {
  body: typeof data.body === "string" ? data.body.slice(0,180) : "Ou gen yon nouvo notifikasyon.",
  icon: "/icons/apple-touch-icon.png", badge: "/icons/apple-touch-icon.png",
  tag: typeof data.tag === "string" ? data.tag.slice(0,80) : "speakeasy",
  data: { url: typeof data.url === "string" && data.url.startsWith("/") ? data.url : "/" }
 }));
});
self.addEventListener("notificationclick", event => {
 event.notification.close();
 const target = event.notification.data?.url || "/";
 event.waitUntil((async () => {
  const windows = await self.clients.matchAll({type:"window",includeUncontrolled:true});
  for (const client of windows) { if ("focus" in client) { await client.focus(); if ("navigate" in client) await client.navigate(target); return; } }
  if (self.clients.openWindow) await self.clients.openWindow(target);
 })());
});
