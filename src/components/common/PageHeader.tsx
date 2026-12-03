import Image from "next/image";
import type { ReactNode } from "react";

import chevronLeft from "@/assets/icons/chevron-left.svg";

/**
 * 화면 상단 바 (높이 56px): 왼쪽 뒤로가기 + 제목(선택).
 * 스크롤해도 위에 붙어 있고, 아래 children(진행 바 등)도 같이 붙는다
 */
export default function PageHeader({
  onBack,
  title,
  action,
  children,
}: {
  onBack: () => void;
  title?: string;
  /** 오른쪽 아이콘 버튼 (예: 회식방의 설정 / 나가기) */
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-20 bg-white/96 backdrop-blur-[10px]">
      {/* 화살표가 Figma처럼 왼쪽 24px에 오도록: 8px + (40px 버튼 - 9px 아이콘) / 2 */}
      <div className="flex h-14 items-center px-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="flex size-10 shrink-0 items-center justify-center"
        >
          <Image src={chevronLeft} alt="" draggable={false} />
        </button>
        {title && (
          <p className="ml-2 min-w-0 flex-1 truncate pr-4 text-heading font-bold text-gray-900">
            {title}
          </p>
        )}
        {action && <div className="ml-auto flex shrink-0 items-center">{action}</div>}
      </div>
      {children}
    </header>
  );
}
