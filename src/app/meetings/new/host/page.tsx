import type { Metadata } from "next";
import { Suspense } from "react";

import HostScreen from "@/components/create-meeting/HostScreen";

export const metadata: Metadata = {
  title: "방장 정보 입력 · 회식날",
};

/** /meetings/new/host — 회식 만들기 마지막: 방장 정보 입력 */
export default function HostPage() {
  // 화면이 주소의 ?step= 값을 읽기 때문에 Suspense로 감싼다 (Next.js 권장)
  return (
    <Suspense>
      <HostScreen />
    </Suspense>
  );
}
