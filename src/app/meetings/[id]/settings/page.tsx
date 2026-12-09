import type { Metadata } from "next";
import { Suspense } from "react";

import SettingsScreen from "@/components/room/settings/SettingsScreen";

export const metadata: Metadata = {
  title: "회식 설정 · 회식날",
};

/** /meetings/[id]/settings — 회식 설정 (방장) */
export default function SettingsPage() {
  // 화면이 주소의 [id] 값을 읽기 때문에 Suspense로 감싼다
  return (
    <Suspense>
      <SettingsScreen />
    </Suspense>
  );
}
