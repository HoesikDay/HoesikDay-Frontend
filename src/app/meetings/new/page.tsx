import type { Metadata } from "next";
import { Suspense } from "react";

import CreateMeetingScreen from "@/components/create-meeting/CreateMeetingScreen";

export const metadata: Metadata = {
  title: "회식 만들기 · 회식날",
};

/** /meetings/new?step=0~5 — 회식 만들기 */
export default function NewMeetingPage() {
  // 화면이 주소의 ?step= 값을 읽기 때문에 Suspense로 감싼다 (Next.js 권장)
  return (
    <Suspense>
      <CreateMeetingScreen />
    </Suspense>
  );
}
