"use client";

import { useEffect, useState } from "react";

import { errorMessage } from "@/lib/api";
import {
  disablePush,
  enablePush,
  getPermission,
  getPushSupport,
  getSubscription,
} from "@/lib/push";
import { getPushPublicKey } from "@/lib/pushApi";
import { getToken } from "@/lib/token";

/**
 * 알림 토글 상태.
 * - hidden: 보여 주지 않는다 (아직 내 정보가 없거나, 서버에 알림 키가 없거나, 확인에 실패)
 * - ios-browser: 아이폰 사파리 등. 홈 화면에 추가하라고 안내
 * - unsupported: 알림을 지원하지 않는 브라우저
 * - denied: 알림 권한을 거절함. 브라우저 설정에서 다시 켜라고 안내
 * - on / off: 켜고 끌 수 있다
 */
export type PushToggleStatus =
  "loading" | "hidden" | "ios-browser" | "unsupported" | "denied" | "on" | "off";

export function usePushToggle(onError: (message: string) => void) {
  const [status, setStatus] = useState<PushToggleStatus>("loading");
  const [publicKey, setPublicKey] = useState<string | null>(null);
  // 켜고 끄는 요청을 보내는 중. 두 번 누르지 못하게 한다
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let ignore = false;
    const settle = (next: PushToggleStatus) => !ignore && setStatus(next);

    (async () => {
      if (!getToken()) return settle("hidden");
      const support = getPushSupport();
      if (support !== "supported") return settle(support);

      try {
        const { publicKey: key } = await getPushPublicKey();
        if (!key) return settle("hidden");
        if (ignore) return;
        setPublicKey(key);
        if (getPermission() === "denied") return settle("denied");
        const subscription = getPermission() === "granted" ? await getSubscription() : null;
        settle(subscription ? "on" : "off");
      } catch {
        settle("hidden");
      }
    })();

    return () => {
      ignore = true;
    };
  }, []);

  const toggle = async (next: boolean) => {
    if (busy || !publicKey) return;
    setBusy(true);
    try {
      if (next) {
        setStatus(await enablePush(publicKey));
      } else {
        await disablePush();
        setStatus("off");
      }
    } catch (error) {
      onError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return { status, busy, toggle };
}
