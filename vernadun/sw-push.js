// Vernadun's service worker: only push notifications for the community.
// It caches nothing and never touches page requests (no fetch handler), so
// the site loads exactly as it does without it.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = {}; }
  const title = data.title || "Vernadun";
  const scope = self.registration.scope;
  event.waitUntil(self.registration.showNotification(title, {
    body: data.body || "Something new in the community",
    icon: new URL("icon-192.png", scope).href,
    badge: new URL("icon-192.png", scope).href,
    tag: data.tag || undefined,
    renotify: Boolean(data.tag),
    data: { url: new URL(String(data.url || "/#community").replace(/^\//, ""), scope).href },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data && event.notification.data.url ? event.notification.data.url : self.registration.scope;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) {
      if (c.url.startsWith(self.registration.scope) && "focus" in c) {
        await c.focus();
        c.postMessage({ type: "vernadun:open", url });
        return;
      }
    }
    await self.clients.openWindow(url);
  })());
});
