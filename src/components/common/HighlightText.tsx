import { findHangulMatch } from "@/lib/hangulSearch";
import { toSearchQuery } from "@/lib/searchQuery";

/**
 * 검색 결과에서 검색어 부분만 보라색으로 칠한다.
 * 예) text="서울 강남구 테헤란로 28", query="테헤란로" → "서울 강남구 [테헤란로] 28"
 * hangul이면 역 검색처럼 초성·덜 친 글자까지 맞춘다. 예) text="강남역", query="ㄱㄴ" → "[강남]역"
 */
export default function HighlightText({
  text,
  query,
  hangul = false,
}: {
  text: string;
  query: string;
  hangul?: boolean;
}) {
  const range = hangul ? findHangulMatch(text, query) : findPlainMatch(text, query);
  if (!range) return <>{text}</>;

  const [start, end] = range;
  return (
    <>
      {text.slice(0, start)}
      <span className="text-primary">{text.slice(start, end)}</span>
      {text.slice(end)}
    </>
  );
}

/** 글자 그대로 찾기 (대소문자 무시, 끝의 덜 친 자음·모음은 빼고) */
function findPlainMatch(text: string, query: string): [number, number] | null {
  const keyword = toSearchQuery(query);
  const index = keyword ? text.toLowerCase().indexOf(keyword.toLowerCase()) : -1;
  return index < 0 ? null : [index, index + keyword.length];
}
