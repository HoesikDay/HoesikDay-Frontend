import { api } from "./api";

/** 알림(웹 푸시) API */

/** 서버 공개키 (base64url). 서버에 키가 없으면 null이고, 그때는 알림 켜기를 보여 주지 않는다 */
export function getPushPublicKey() {
  return api<{ publicKey: string | null }>("/api/push/public-key");
}

/** 브라우저 구독(PushSubscription.toJSON()) 그대로 */
export interface PushSubscriptionBody {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

/** 알림 켜기. 사용자마다 하나만 저장해서, 다른 기기에서 켜면 그 기기로 바뀐다 */
export function savePushSubscription(body: PushSubscriptionBody) {
  return api<null>("/api/push/subscription", { method: "PUT", body });
}

/** 알림 끄기. 구독이 없어도 성공 */
export function deletePushSubscription() {
  return api<null>("/api/push/subscription", { method: "DELETE" });
}
