import { useCallback, useEffect, useState } from "react";

import { errorMessage } from "@/lib/api";
import { toSearchQuery } from "@/lib/searchQuery";

import { useDebouncedValue } from "./useDebouncedValue";

/** 검색 API 한 페이지 */
export interface SearchPage<T> {
  items: T[];
  page: number;
  hasNext: boolean;
  /** 결과 대신 온 서버 안내 문구 */
  guide?: string | null;
}

interface SearchResult<T> extends SearchPage<T> {
  /** 이 결과를 받은 검색어 */
  query: string;
  error: string | null;
}

/**
 * 페이지가 나뉜 검색 (주소·가게 공용).
 * - 입력이 delay(기본 300ms) 동안 멈추면 검색하고, minLength보다 짧으면 부르지 않는다
 * - 끝에 덜 친 자음·모음은 빼고 검색한다 ("곱ㅊ"이면 "곱")
 * - 새 검색어 결과가 올 때까지는 이전 결과를 그대로 보여 줘서 목록이 깜빡이지 않는다
 * - loadMore로 다음 페이지를 이어 붙인다
 *
 * fetchPage는 그릴 때마다 새로 만들지 않는다 (컴포넌트 밖에 두거나 useCallback). 바뀌면 다시 검색한다
 *
 * status
 * - idle: 검색어가 짧다
 * - searching: 입력 중이거나 응답을 기다리는 중
 * - done: 결과가 왔다 (결과 없음·guide·error도 done)
 */
export function usePagedSearch<T>(
  keyword: string,
  minLength: number,
  fetchPage: (query: string, page: number) => Promise<SearchPage<T>>,
  delay?: number,
) {
  const trimmed = toSearchQuery(keyword);
  const query = useDebouncedValue(trimmed, delay);
  const enabled = query.length >= minLength;

  const [result, setResult] = useState<SearchResult<T> | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    // 응답이 오기 전에 검색어가 바뀌면 늦게 온 응답은 버린다
    let ignore = false;
    fetchPage(query, 1).then(
      (data) => !ignore && setResult({ ...data, query, error: null }),
      (error) =>
        !ignore &&
        setResult({ query, items: [], page: 1, hasNext: false, error: errorMessage(error) }),
    );
    return () => {
      ignore = true;
    };
  }, [query, enabled, fetchPage]);

  const loadMore = useCallback(() => {
    if (!result?.hasNext || loadingMore) return;
    const { query: currentQuery, page } = result;
    setLoadingMore(true);
    fetchPage(currentQuery, page + 1)
      .then((data) =>
        setResult((prev) =>
          // 그사이 검색어가 바뀌었으면 이어 붙이지 않는다
          prev?.query === currentQuery
            ? {
                ...prev,
                items: [...prev.items, ...data.items],
                page: data.page,
                hasNext: data.hasNext,
              }
            : prev,
        ),
      )
      // 못 불러오면 이미 보이는 결과만 남긴다. hasNext를 꺼서 목록 끝이 보이는 동안 계속 다시 부르지 않게 한다
      .catch(() =>
        setResult((prev) => (prev?.query === currentQuery ? { ...prev, hasNext: false } : prev)),
      )
      .finally(() => setLoadingMore(false));
  }, [result, loadingMore, fetchPage]);

  if (trimmed.length < minLength) {
    return {
      status: "idle" as const,
      items: [],
      guide: null,
      error: null,
      hasNext: false,
      loadMore,
    };
  }

  const current = result?.query === trimmed ? result : null;
  return {
    status: current ? ("done" as const) : ("searching" as const),
    // 새 결과가 오기 전에는 이전 결과를 보여 준다
    items: result?.items ?? [],
    guide: current?.guide ?? null,
    error: current?.error ?? null,
    hasNext: current?.hasNext ?? false,
    loadMore,
  };
}
