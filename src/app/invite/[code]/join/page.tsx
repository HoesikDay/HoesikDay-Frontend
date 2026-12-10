import type { Metadata } from "next";
import { Suspense } from "react";

import JoinScreen from "@/components/join/JoinScreen";

export const metadata: Metadata = {
  title: "회식 참여 · 회식날",
};

/** /invite/[code]/join — 초대받은 사람의 참여 정보 입력 */
export default function JoinPage() {
  // 화면이 주소의 [code]와 ?step= 값을 읽기 때문에 Suspense로 감싼다 (Next.js 권장)
  return (
    <Suspense>
      <JoinScreen />
    </Suspense>
  );
}
