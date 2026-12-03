import type { ReactNode } from "react";

import { BottomCtaBar } from "./BottomCta";
import PageHeader from "./PageHeader";

interface StepLayoutProps {
  onBack: () => void;
  /** 상단 바 제목 (예: 참여하는 회식 이름). 없으면 화살표만 */
  headerTitle?: string;
  /** 진행 바. 없으면 진행 바 없이 (예: 재참여 화면) */
  progress?: {
    /** 지금 몇 번째 단계인지 (0부터). 진행 바가 이만큼 + 1칸 보라색 */
    step: number;
    total: number;
    /** 화면 낭독기가 읽을 이름. 예) 회식 만들기 진행 */
    label: string;
  };
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** 화면 아래 고정 버튼. 종류 선택 단계처럼 버튼이 없으면 비워둔다 */
  cta?: ReactNode;
}

/**
 * 한 단계씩 입력하는 화면들이 같이 쓰는 틀 (회식 만들기, 참여 정보 입력).
 * 상단 바(뒤로가기) → 진행 바 → 제목 → 설명 → 내용 → 하단 고정 버튼
 */
export default function StepLayout({
  onBack,
  headerTitle,
  progress,
  title,
  description,
  children,
  cta,
}: StepLayoutProps) {
  return (
    <main className="min-h-dvh bg-white pb-[160px]">
      <PageHeader onBack={onBack} title={headerTitle}>
        {progress && (
          <div
            className="flex gap-1 px-6"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={progress.total}
            aria-valuenow={progress.step + 1}
            aria-label={progress.label}
          >
            {Array.from({ length: progress.total }, (_, index) => (
              <span
                key={index}
                className={`h-1 flex-1 rounded-pill transition-colors duration-300 ${
                  index <= progress.step ? "bg-primary" : "bg-gray-200"
                }`}
              />
            ))}
          </div>
        )}
      </PageHeader>

      <div className={`px-6 ${progress ? "pt-5" : "pt-3"}`}>
        <h1 className="text-title1 whitespace-pre-line text-gray-900">{title}</h1>
        {description && <p className="mt-1.5 text-sub text-gray-600">{description}</p>}
        {children && <div className="mt-6">{children}</div>}
      </div>

      {cta && <BottomCtaBar>{cta}</BottomCtaBar>}
    </main>
  );
}
