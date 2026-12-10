import { toSearchQuery } from "@/lib/searchQuery";

/**
 * 검색 결과에서 검색어 부분만 보라색으로 칠한다.
 * 예) text="서울 강남구 테헤란로 28", query="테헤란로" → "서울 강남구 [테헤란로] 28"
 */
export default function HighlightText({ text, query }: { text: string; query: string }) {
  const keyword = toSearchQuery(query);
  const index = keyword ? text.toLowerCase().indexOf(keyword.toLowerCase()) : -1;
  if (index < 0) return <>{text}</>;

  return (
    <>
      {text.slice(0, index)}
      <span className="text-primary">{text.slice(index, index + keyword.length)}</span>
      {text.slice(index + keyword.length)}
    </>
  );
}
