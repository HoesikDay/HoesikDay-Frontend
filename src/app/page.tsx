import { Suspense } from "react";

import HomeScreen from "@/components/home/HomeScreen";

export default function Home() {
  // HomeScreen이 주소의 ?demo= 값을 읽기 때문에 Suspense로 감싼다 (Next.js 권장)
  return (
    <Suspense>
      <HomeScreen />
    </Suspense>
  );
}
