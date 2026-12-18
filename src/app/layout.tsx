import type { Metadata } from "next";
import KakaoInAppEscape from "@/components/common/KakaoInAppEscape";
import PushResync from "@/components/common/PushResync";
// Pretendard를 글자 묶음(92개)으로 나눈 판. 화면에 나온 글자가 든 묶음만 받는다 (통째로 받으면 2MB)
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "회식날",
  description: "회식 일정·장소·귀가 조율",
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
