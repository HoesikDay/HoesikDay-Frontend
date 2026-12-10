import type { Address, Station } from "@/types/location";

import { api } from "./api";

/** 주소·역 API (모두 토큰 없이 부를 수 있다) */

export interface AddressSearchResult {
  totalCount: number;
  page: number;
  hasNext: boolean;
  /** 검색어가 너무 넓거나("서울") 숫자·특수문자뿐이면 결과 대신 오는 안내 문구. 그대로 보여 준다 */
  guide: string | null;
  addresses: Address[];
}

/** 주소 검색 (한 페이지 10건, page는 1부터). 검색어가 2자 미만이면 서버가 빈 결과를 준다 */
export function searchAddresses(query: string, page = 1) {
  const params = new URLSearchParams({ query, page: String(page) });
  return api<AddressSearchResult>(`/api/addresses?${params}`);
}

/** 고른 주소에서 가까운 역 (10km 안에 없으면 null). 검색 결과마다 말고 고른 직후 한 번만 부른다 */
export async function getNearestStation(addressKey: string) {
  const params = new URLSearchParams({ addressKey });
  const { station } = await api<{ station: Station | null }>(
    `/api/addresses/nearest-station?${params}`,
  );
  return station;
}

/** 역 이름 검색 (최대 20건). "강남역"·"강남 역"도 "강남"으로 찾는다 */
export function searchStations(query: string) {
  const params = new URLSearchParams({ query });
  return api<Station[]>(`/api/stations?${params}`);
}
