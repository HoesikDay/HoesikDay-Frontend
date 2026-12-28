"use client";

import { useEffect } from "react";

import { resyncPush } from "@/lib/push";
import { getToken } from "@/lib/token";

/**
 * 앱을 열 때 한 번: 이 기기에서 알림을 켜 뒀으면 구독을 서버에 다시 보낸다.
 * 서버는 사용자마다 구독 하나만 두므로, 다른 기기에서 켰어도 지금 연 기기로 돌아온다.
 * 화면에는 아무것도 그리지 않는다
 */
export default function PushResync() {
  useEffect(() => {
    // 아직 내 정보를 만들지 않은 사람은 서버에 보낼 수 없다
    if (getToken()) void resyncPush();
  }, []);
  return null;
}
