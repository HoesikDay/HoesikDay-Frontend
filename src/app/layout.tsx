import type { Metadata } from "next";
import KakaoInAppEscape from "@/components/common/KakaoInAppEscape";
import PushResync from "@/components/common/PushResync";
// Pretendard를 글자 묶음(92개)으로 나눈 판. 화면에 나온 글자가 든 묶음만 받는다 (통째로 받으면 2MB)
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

// 프론트 주소. 공유 카드 이미지처럼 https://로 시작하는 전체 주소가 필요한 곳에 쓴다 (빌드할 때 읽는다)
const SITE_URL = process.env.SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "회식날",
  description: "회식 일정·장소·귀가 조율",
  // 링크를 메신저에 보냈을 때 보이는 카드. 따로 정하지 않은 화면은 모두 이 카드를 쓴다
  openGraph: {
    type: "website",
    siteName: "회식날",
    locale: "ko_KR",
    title: "회식날",
    description: "날짜·장소 투표부터 막차·택시비까지",
    images: [
      {
        url: "/og-default.png",
        width: 1200,
        height: 630,
        alt: "회식 정하기, 링크 하나로 끝. 날짜 투표, 공평한 장소, 막차 확인",
      },
    ],
  },
  // 아이폰 홈 화면에 추가하면 주소창 없는 앱으로 열린다 (그래야 알림을 받을 수 있다)
  appleWebApp: { capable: true, title: "회식날", statusBarStyle: "default" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <head>
        <KakaoInAppEscape />
      </head>
      <body>
        <div className="relative mx-auto min-h-dvh w-full max-w-app bg-white min-[560px]:shadow-[0_0_0_1px_var(--color-gray-200)]">
          {children}
        </div>
        <PushResync />
      </body>
    </html>
  );
}
