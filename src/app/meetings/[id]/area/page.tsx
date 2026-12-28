import type { Metadata } from "next";
import { Suspense } from "react";

import AreaScreen from "@/components/room/area/AreaScreen";

export const metadata: Metadata = {
  title: "동네 가게 · 회식날",
};

/** /meetings/[id]/area?station=21&name=역삼 — 동네 가게 보기 */
export default function AreaPage() {
  // 화면이 주소의 [id]와 ?station=·?name= 값을 읽기 때문에 Suspense로 감싼다
  return (
    <Suspense>
      <AreaScreen />
    </Suspense>
  );
}
