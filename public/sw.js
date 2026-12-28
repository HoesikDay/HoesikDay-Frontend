/**
 * 회식날 서비스 워커: 서버가 보낸 알림을 띄우고, 누르면 그 회식방을 연다.
 *
 * 알림 본문은 JSON { title, body, url, tag } (서버 PushMessage).
 * 같은 tag(회식마다 하나)의 알림은 새 알림이 이전 알림을 바꾼다.
 *
 * 이 파일은 빌드 없이 그대로 나가므로 브라우저가 바로 읽을 수 있는 문법만 쓴다.
 * 오프라인 캐시는 하지 않는다 (fetch 처리 없음).
 */

self.addEventListener("install", () => {
  // 새 버전이 오면 기다리지 않고 바로 바꾼다 (캐시가 없어서 바로 바꿔도 안전하다)
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data ? event.data.json() : {};
  } catch {
    message = { body: event.data ? event.data.text() : "" };
  }

  const title = message.title || "회식날";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: message.body || "",
      tag: message.tag || undefined,
      // 같은 tag로 바뀌어도 다시 소리·진동으로 알린다
      renotify: Boolean(message.tag),
      icon: "/icons/icon-192.png",
      data: { url: message.url || "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/", self.location.origin).href;

  event.waitUntil(
    (async () => {
      // 이미 열린 회식날 창이 있으면 그 창에서 열고, 없으면 새 창을 연다
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const existing = windows.find(
        (client) => new URL(client.url).origin === self.location.origin,
      );
      if (existing) {
        await existing.focus();
        if (existing.url !== url)
          await existing.navigate(url).catch(() => self.clients.openWindow(url));
        return;
      }
      await self.clients.openWindow(url);
    })(),
  );
});
