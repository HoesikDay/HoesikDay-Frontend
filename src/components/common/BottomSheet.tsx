"use client";

import { useEffect, type ReactNode } from "react";

interface BottomSheetProps {
  onClose: () => void;
  /** true면 화면 위쪽 85px만 남기고 거의 꽉 차게 (검색처럼 목록이 길어질 때) */
  fullHeight?: boolean;
  /** 화면 낭독기가 읽을 시트 이름 */
  label: string;
  children: ReactNode;
}

/**
 * 화면 아래에서 올라오는 창 (Figma 03-07 ~ 03-11, 03-16).
 * 뒤의 어두운 배경을 누르거나 ESC를 누르면 닫힌다.
 * 보여줄지 말지는 부모가 정한다: {open && <BottomSheet ... />}
 */
export default function BottomSheet({ onClose, fullHeight, label, children }: BottomSheetProps) {
  useEffect(() => {
    // 시트가 떠 있는 동안 뒤 화면이 스크롤되지 않게
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40 mx-auto max-w-app">
      <div className="absolute inset-0 animate-fade-in bg-black/45" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`absolute inset-x-0 bottom-0 flex animate-sheet-up flex-col rounded-t-sheet bg-white pb-[calc(20px+env(safe-area-inset-bottom))] ${
          fullHeight ? "top-[85px]" : "max-h-[calc(100dvh-85px)]"
        }`}
      >
        {/* 손잡이 모양 */}
        <span className="mx-auto mt-3 h-[5px] w-10 shrink-0 rounded-pill bg-gray-200" />
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pt-[17px]">
          {children}
        </div>
      </div>
    </div>
  );
}
