import { useCallback, useEffect, useState } from "react";

import { errorMessage } from "@/lib/api";
import { searchAddresses } from "@/lib/locationApi";
import type { Address } from "@/types/location";

import { useDebouncedValue } from "./useDebouncedValue";

/** 서버가 검색하는 최소 글자 수 */
const MIN_LENGTH = 2;

interface SearchResult {
  /** 이 결과를 받은 검색어 */
  query: string;
  addresses: Address[];
  page: number;
  hasNext: boolean;
  guide: string | null;
  error: string | null;
}

/**
 * 주소 검색 (회사 주소·집 주소 공용).
 * - 입력이 300ms 멈추면 검색하고, 2자 미만이면 부르지 않는다
 * - 새 검색어 결과가 올 때까지는 이전 결과를 그대로 보여 줘서 목록이 깜빡이지 않는다
 * - loadMore로 다음 페이지를 이어 붙인다
 *
 * status
 * - idle: 검색어가 2자 미만
 * - searching: 입력 중이거나 응답을 기다리는 중
 * - done: 결과가 왔다 (결과 없음·guide·error도 done)
 */
export function useAddressSearch(keyword: string) {
  const trimmed = keyword.trim();
  const query = useDebouncedValue(trimmed);
  const enabled = query.length >= MIN_LENGTH;

  const [result, setResult] = useState<SearchResult | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    // 응답이 오기 전에 검색어가 바뀌면 늦게 온 응답은 버린다
    let ignore = false;
    searchAddresses(query).then(
      (data) => {
        if (ignore) return;
        setResult({
          query,
          addresses: data.addresses,
          page: data.page,
          hasNext: data.hasNext,
          guide: data.guide,
          error: null,
        });
      },
      (error) => {
        if (ignore) return;
        setResult({
          query,
          addresses: [],
          page: 1,
          hasNext: false,
          guide: null,
          error: errorMessage(error),
        });
      },
    );
    return () => {
      ignore = true;
    };
  }, [query, enabled]);

  const loadMore = useCallback(() => {
    if (!result?.hasNext || loadingMore) return;
    const { query: currentQuery, page } = result;
    setLoadingMore(true);
    searchAddresses(currentQuery, page + 1)
      .then((data) =>
        setResult((prev) =>
          // 그사이 검색어가 바뀌었으면 이어 붙이지 않는다
          prev?.query === currentQuery
            ? {
                ...prev,
                addresses: [...prev.addresses, ...data.addresses],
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
  }, [result, loadingMore]);

  if (trimmed.length < MIN_LENGTH) {
    return {
      status: "idle" as const,
      addresses: [],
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
    addresses: result?.addresses ?? [],
    guide: current?.guide ?? null,
    error: current?.error ?? null,
    hasNext: current?.hasNext ?? false,
    loadMore,
  };
}
