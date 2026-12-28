"use client";

import { useEffect, type ReactNode } from "react";

/**
 * 화면 가운데 뜨는 확인창 (Figma 11-07 회식 삭제, 11-08 나가기).
 * 되돌릴 수 없는 일을 하기 전에 한 번 더 묻는다. 빨간 버튼이 실제로 하는 버튼.
 * 뒤 배경을 누르거나 ESC를 누르면 취소와 같다.
 * 보여줄지 말지는 부모가 정한다: {open && <ConfirmDialog ... />}
 */
export default function ConfirmDialog({
  title,
  description,
  confirmLabel,
  onCancel,
  onConfirm,
}: {
  title: string;
  description: ReactNode;
  /** 빨간 버튼 문구. 예) 삭제하기, 나가기 */
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    // 확인창이 떠 있는 동안 뒤 화면이 스크롤되지 않게
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const cancelOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", cancelOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", cancelOnEscape);
    };
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-app items-center justify-center px-[35px]">
      <div className="absolute inset-0 animate-fade-in bg-black/45" onClick={onCancel} />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
        className="relative w-full max-w-[320px] animate-fade-in rounded-[22px] bg-white px-5 pt-6 pb-4 text-center"
      >
        <h2 id="confirm-dialog-title" className="text-subtitle font-bold text-gray-900">
          {title}
        </h2>
        <p id="confirm-dialog-description" className="mt-2 text-label break-keep text-gray-600">
          {description}
        </p>
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="h-12 flex-1 rounded-lg bg-gray-100 text-body font-bold text-gray-700"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-12 flex-1 rounded-lg bg-red text-body font-bold text-white"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
