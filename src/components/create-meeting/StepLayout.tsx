import Image from "next/image";
import type { ReactNode } from "react";

import chevronLeft from "@/assets/icons/chevron-left.svg";
import { BottomCtaBar } from "@/components/common/BottomCta";

export const TOTAL_STEPS = 6;

interface StepLayoutProps {
  /** 지금 몇 번째 단계인지 (0부터). 진행 바가 이만큼 + 1칸 보라색 */
  step: number;
  onBack: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  /** 화면 아래 고정 버튼. 종류 선택 단계처럼 버튼이 없으면 비워둔다 */
  cta?: ReactNode;
}

/**
 * 회식 만들기 모든 단계가 같이 쓰는 틀.
 * 상단 바(뒤로가기) → 진행 바(6칸) → 제목 → 설명 → 내용 → 하단 고정 버튼
 */
export default function StepLayout({
  step,
  onBack,
  title,
  description,
  children,
  cta,
}: StepLayoutProps) {
  return (
    <main className="min-h-dvh bg-white pb-[130px]">
      <header className="sticky top-0 z-20 bg-white/96 backdrop-blur-[10px]">
        {/* 화살표가 Figma처럼 왼쪽 24px에 오도록: 8px + (40px 버튼 - 9px 아이콘) / 2 */}
        <div className="flex h-14 items-center px-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로 가기"
            className="flex size-10 items-center justify-center"
          >
            <Image src={chevronLeft} alt="" draggable={false} />
          </button>
        </div>

        <div
          className="flex gap-1 px-6"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={TOTAL_STEPS}
          aria-valuenow={step + 1}
          aria-label="회식 만들기 진행"
        >
          {Array.from({ length: TOTAL_STEPS }, (_, index) => (
            <span
              key={index}
              className={`h-1 flex-1 rounded-pill transition-colors duration-300 ${
                index <= step ? "bg-primary" : "bg-gray-200"
              }`}
            />
          ))}
        </div>
      </header>

      <div className="px-6 pt-5">
        <h1 className="text-title1 whitespace-pre-line text-gray-900">{title}</h1>
        {description && <p className="mt-1.5 text-sub text-gray-600">{description}</p>}
        <div className="mt-6">{children}</div>
      </div>

      {cta && <BottomCtaBar>{cta}</BottomCtaBar>}
    </main>
  );
}
