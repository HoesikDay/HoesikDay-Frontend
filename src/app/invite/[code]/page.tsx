import type { Metadata } from "next";
import { Suspense } from "react";

import InviteScreen from "@/components/invite/InviteScreen";

export const metadata: Metadata = {
  title: "회식 초대 · 회식날",
};

/** /invite/[code] — 초대 링크로 들어온 사람이 참여 전에 보는 화면 */
export default function InvitePage() {
  // 화면이 주소의 [code] 값을 읽기 때문에 Suspense로 감싼다 (Next.js 권장)
  return (
    <Suspense>
      <InviteScreen />
    </Suspense>
  );
}
