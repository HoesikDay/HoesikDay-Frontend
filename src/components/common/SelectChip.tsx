import type { ButtonHTMLAttributes } from "react";

/**
 * 하나를 고르는 둥근 칩 (디자인 시스템 Chip/Select).
 * 고른 칩은 검정 배경 + 흰 글자, 나머지는 회색
 */
export default function SelectChip({
  selected,
  size = "md",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean; size?: "sm" | "md" }) {
  const sizeClass = size === "md" ? "h-10 px-4 text-sub" : "h-9 px-3.5 text-label";
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`shrink-0 rounded-pill font-bold transition-colors ${sizeClass} ${
        selected ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-700"
      } ${className}`}
      {...props}
    />
  );
}
