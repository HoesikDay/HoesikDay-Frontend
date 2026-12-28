import type { Metadata } from "next";

import MyInfoScreen from "@/components/profile/MyInfoScreen";

export const metadata: Metadata = {
  title: "내 정보 수정 · 회식날",
};

/** /me — 내 정보 수정 (홈 상단 내 정보 아이콘) */
export default function MyInfoPage() {
  return <MyInfoScreen />;
}
