import type { Metadata } from "next";
import { Suspense } from "react";

import RouteScreen from "@/components/room/route/RouteScreen";

export const metadata: Metadata = {
  title: "가는 길 · 회식날",
};

/** /meetings/[id]/route?to=place|home — 가는 길 */
export default function RoutePage() {
  // 화면이 주소의 [id]와 ?to= 값을 읽기 때문에 Suspense로 감싼다
  return (
    <Suspense>
      <RouteScreen />
    </Suspense>
  );
}
