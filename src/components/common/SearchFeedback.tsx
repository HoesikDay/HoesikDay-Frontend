import type { ReactNode } from "react";

/**
 * 검색이 끝났는데 보여 줄 목록이 없을 때의 문구.
 * 서버 에러 → 서버 안내(guide, 예: 검색어가 너무 넓어요) → 결과 없음 순서로 하나만 보여 준다.
 * 검색 중이거나 결과가 있으면 아무것도 그리지 않는다
 */
export default function SearchFeedback({
  status,
  error,
  guide,
  empty,
  emptyMessage,
  className = "mt-10",
}: {
  status: "idle" | "searching" | "done";
  error: string | null;
  guide?: string | null;
  /** 결과가 0건인지 */
  empty: boolean;
  /** 결과 없음 문구. 없으면 "검색 결과가 없어요" */
  emptyMessage?: ReactNode;
  className?: string;
}) {
  if (status !== "done") return null;

  const message = error ?? guide ?? (empty ? (emptyMessage ?? "검색 결과가 없어요") : null);
  if (!message) return null;

  return <div className={`text-center text-sub text-gray-500 ${className}`}>{message}</div>;
}
