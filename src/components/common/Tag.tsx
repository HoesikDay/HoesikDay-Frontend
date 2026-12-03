import type { ReactNode } from "react";

/**
 * 회색 작은 이름표 (높이 24px). 예) 공식 회식, 확정, 방장, 필수, 가장 많이 돼요
 */
export default function Tag({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex h-6 shrink-0 items-center gap-1 rounded-xs bg-surface-tag px-2 text-caption font-medium text-tag ${className}`}
    >
      {children}
    </span>
  );
}
