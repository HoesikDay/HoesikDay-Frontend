import type { Metadata } from "next";
import { Suspense } from "react";

import RoomScreen from "@/components/room/RoomScreen";

export const metadata: Metadata = {
  title: "회식방 · 회식날",
};

/** /meetings/[id] — 회식방 (?tab=member | date | place | confirm) */
export default function RoomPage() {
  // 화면이 주소의 [id]와 ?tab= 값을 읽기 때문에 Suspense로 감싼다 (Next.js 권장)
  return (
    <Suspense>
      <RoomScreen />
    </Suspense>
  );
}
