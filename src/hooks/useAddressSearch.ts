import { searchAddresses } from "@/lib/locationApi";

import { usePagedSearch } from "./usePagedSearch";

/** 서버가 검색하는 최소 글자 수 */
const MIN_LENGTH = 2;

async function fetchPage(query: string, page: number) {
  const { addresses, ...rest } = await searchAddresses(query, page);
  return { ...rest, items: addresses };
}

/** 주소 검색 (회사 주소·집 주소 공용). 동작은 usePagedSearch 참고 */
export function useAddressSearch(keyword: string) {
  const { items, ...search } = usePagedSearch(keyword, MIN_LENGTH, fetchPage);
  return { ...search, addresses: items };
}
