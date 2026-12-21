import type { ButtonHTMLAttributes } from "react";

/**
 * 고른 값 옆 작은 "변경" 버튼 (높이 34px).
 * - white: 회색 카드 위 (고른 주소·가게·집). 흰 바탕 + 옅은 테두리
 * - gray: 흰 화면 위 줄 (내 정보·회식 설정). 회색 바탕
 * 너비는 글자에 맞추고(좌우 12px), fixedWidth면 50px로 고정한다. 왼쪽 여백(ml-3)은 쓰는 곳에서 붙인다
 */
export type ChangeButtonTone = "white" | "gray";

const toneClass: Record<ChangeButtonTone, string> = {
  white: "bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.04)]",
  gray: "bg-surface-box",
};

export default function ChangeButton({
  tone,
  fixedWidth = false,
  className = "",
  children = "변경",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone: ChangeButtonTone; fixedWidth?: boolean }) {
  return (
    <button
      type="button"
      className={`h-[34px] shrink-0 rounded-sm text-label font-bold text-gray-700 ${fixedWidth ? "w-[50px]" : "px-3"} ${toneClass[tone]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
