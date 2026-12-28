import type { Metadata } from "next";
import { Suspense } from "react";

import InviteScreen from "@/components/invite/InviteScreen";

export const metadata: Metadata = {
  title: "회식 초대 · 회식날",
  // 초대 링크를 메신저에 보냈을 때 보이는 카드. 모든 초대가 같다 (회식 이름은 넣지 않는다)
  // openGraph는 layout.tsx의 값과 합쳐지지 않고 통째로 바뀌어서 공통 값도 다시 적는다
  openGraph: {
    type: "website",
    siteName: "회식날",
    locale: "ko_KR",
    title: "회식에 초대받았어요",
    description: "날짜와 장소를 투표해 주세요",
    images: [
      {
        url: "/og-invite.png",
        width: 1200,
        height: 630,
        alt: "회식에 초대받았어요. 날짜와 장소를 투표해 주세요",
      },
    ],
  },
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
