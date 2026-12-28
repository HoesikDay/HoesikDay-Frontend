import { deletePushSubscription, savePushSubscription, type PushSubscriptionBody } from "./pushApi";

/**
 * 브라우저 알림(웹 푸시) 켜기·끄기.
 * 서비스 워커(public/sw.js)가 서버 알림을 받아 띄우고, 누르면 회식방을 연다.
 *
 * - 서버는 사용자마다 구독 하나만 저장한다. 다른 기기에서 켜면 그 기기로 바뀌므로,
 *   앱을 열 때 이 기기에 구독이 있으면 다시 보낸다 (resyncPush)
 * - 아이폰·아이패드는 홈 화면에 추가한 앱에서만 알림을 쓸 수 있다 (iOS 16.4 이상)
 */

const SW_URL = "/sw.js";

/**
 * 이 브라우저에서 알림을 쓸 수 있는지.
 * - supported: 쓸 수 있다
 * - ios-browser: 아이폰·아이패드의 사파리 등. 홈 화면에 추가하면 쓸 수 있다
 * - unsupported: 알림을 지원하지 않는 브라우저 (카카오톡 인앱 등)
 */
export type PushSupport = "supported" | "ios-browser" | "unsupported";

export function isIos() {
  const ua = navigator.userAgent;
  // 아이패드 사파리는 맥으로 보이므로 터치 여부로 가른다
  return /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
}

/** 홈 화면에 추가한 앱으로 열었는지 */
function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function getPushSupport(): PushSupport {
  const supported =
    "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  if (supported) return "supported";
  if (isIos() && !isStandalone()) return "ios-browser";
  return "unsupported";
}

/** 알림 권한. 거절했으면 브라우저 설정에서 다시 켜야 한다 */
export function getPermission(): NotificationPermission {
  return Notification.permission;
}

/** 서비스 워커를 등록하고 준비될 때까지 기다린다. 이미 등록돼 있으면 새 버전만 확인한다 */
async function readyRegistration() {
  await navigator.serviceWorker.register(SW_URL, { scope: "/", updateViaCache: "none" });
  return navigator.serviceWorker.ready;
}

/** 이 기기의 구독. 없으면 null */
export async function getSubscription() {
  const registration = await readyRegistration();
  return registration.pushManager.getSubscription();
}

/** 서버 공개키(base64url) → subscribe에 넘길 바이트 */
function decodeBase64Url(value: string) {
  const base64 = (value + "=".repeat((4 - (value.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const raw = window.atob(base64);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

function toBody(subscription: PushSubscription): PushSubscriptionBody {
  const json = subscription.toJSON();
  return {
    endpoint: subscription.endpoint,
    keys: { p256dh: json.keys?.p256dh ?? "", auth: json.keys?.auth ?? "" },
  };
}

/**
 * 알림 켜기: 권한 요청 → 구독 → 서버에 저장.
 * 권한을 거절하면 "denied", 권한 창을 그냥 닫으면 "off"를 돌려준다.
 * 서버 저장에 실패하면 이 기기 구독도 되돌리고 에러를 던진다
 */
export async function enablePush(publicKey: string): Promise<"on" | "off" | "denied"> {
  // 권한 창은 버튼을 누른 바로 그때 띄워야 한다 (사파리는 다른 await 뒤면 막는다)
  const permission = await Notification.requestPermission();
  if (permission === "denied") return "denied";
  if (permission !== "granted") return "off";

  const registration = await readyRegistration();
  const applicationServerKey = decodeBase64Url(publicKey);

  // 서버 키가 바뀌었으면 예전 구독으로는 받을 수 없으니 새로 만든다
  const existing = await registration.pushManager.getSubscription();
  if (existing && !sameKey(existing, applicationServerKey)) await existing.unsubscribe();

  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey,
  });
  try {
    await savePushSubscription(toBody(subscription));
  } catch (error) {
    await subscription.unsubscribe().catch(() => {});
    throw error;
  }
  return "on";
}

function sameKey(subscription: PushSubscription, key: Uint8Array) {
  const current = subscription.options.applicationServerKey;
  if (!current) return false;
  const bytes = new Uint8Array(current);
  return bytes.length === key.length && bytes.every((byte, i) => byte === key[i]);
}

/** 알림 끄기: 서버에서 지운 뒤 이 기기 구독도 해제한다. 서버에서 못 지우면 에러를 던지고 그대로 둔다 */
export async function disablePush() {
  await deletePushSubscription();
  const subscription = await getSubscription();
  await subscription?.unsubscribe().catch(() => {});
}

/**
 * 앱을 열 때: 알림을 켜 둔 기기면 구독을 서버에 다시 보낸다.
 * 다른 기기에서 켜서 서버 구독이 바뀌었거나, 브라우저가 구독을 새로 만든 경우를 바로잡는다.
 * 실패해도 화면에는 알리지 않는다 (다음에 열 때 다시 보낸다)
 */
export async function resyncPush() {
  if (getPushSupport() !== "supported" || getPermission() !== "granted") return;
  try {
    const subscription = await getSubscription();
    if (subscription) await savePushSubscription(toBody(subscription));
  } catch {
    // 다음에 앱을 열 때 다시 보낸다
  }
}
