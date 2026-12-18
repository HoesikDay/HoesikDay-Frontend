import { useEffect, useState } from "react";

import { errorMessage } from "@/lib/api";
import { searchStations } from "@/lib/locationApi";
import { toStationQuery } from "@/lib/searchQuery";
import type { Station } from "@/types/location";

import { FAST_SEARCH_DELAY, useDebouncedValue } from "./useDebouncedValue";

interface SearchResult {
  query: string;
  stations: Station[];
  error: string | null;
}

/**
 * 역 이름 검색. 입력이 150ms 멈추면 검색하고, 검색어가 비면 부르지 않는다.
 * 초성("ㄱㄴ" → 강남)과 덜 친 글자("강ㄴ")도 서버가 찾아 주므로 자르지 않고 보낸다.
 * status는 useAddressSearch와 같다 (idle / searching / done)
 */
export function useStationSearch(keyword: string) {
  const trimmed = toStationQuery(keyword);
  const query = useDebouncedValue(trimmed, FAST_SEARCH_DELAY);

  const [result, setResult] = useState<SearchResult | null>(null);

  useEffect(() => {
    if (!query) return;
    let ignore = false;
    searchStations(query).then(
      (stations) => !ignore && setResult({ query, stations, error: null }),
      (error) => !ignore && setResult({ query, stations: [], error: errorMessage(error) }),
    );
    return () => {
      ignore = true;
    };
  }, [query]);

  if (!trimmed) return { status: "idle" as const, stations: [], error: null };

  const current = result?.query === trimmed ? result : null;
  return {
    status: current ? ("done" as const) : ("searching" as const),
    stations: result?.stations ?? [],
    error: current?.error ?? null,
  };
}
