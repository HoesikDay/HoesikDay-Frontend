import type { Address, Station } from "@/types/location";

// TODO: 주소·역 검색 API가 생기면 이 파일 대신 API를 부른다

/** 주소 검색 목업 (회사 주소 · 집 주소 공용) */
export const mockAddresses: Address[] = [
  { id: "a1", road: "서울 강남구 테헤란로 28", dong: "역삼동", walk: "역삼역 도보 9분" },
  { id: "a2", road: "서울 강남구 테헤란로 80-14", dong: "역삼동", walk: "역삼역 도보 2분" },
  { id: "a3", road: "서울 강남구 테헤란로 206", dong: "역삼동", walk: "역삼역 도보 7분" },
  { id: "a4", road: "서울 강남구 테헤란로 156", dong: "삼성동", walk: "삼성역 도보 9분" },
  { id: "a5", road: "서울 마포구 양화로 45", dong: "서교동", walk: "합정역 도보 3분" },
  { id: "a6", road: "서울 마포구 양화로 156", dong: "동교동", walk: "홍대입구역 도보 2분" },
  { id: "a7", road: "경기 성남시 분당구 정자일로 74", dong: "정자동", walk: "정자역 도보 8분" },
  { id: "a8", road: "경기 성남시 분당구 정자일로 170-10", dong: "정자동", walk: "정자역 도보 1분" },
  { id: "a9", road: "경기 성남시 분당구 정자일로 292-8", dong: "정자동", walk: "정자역 도보 6분" },
  { id: "a10", road: "경기 성남시 분당구 불정로 82", dong: "정자동", walk: "정자역 도보 9분" },
  { id: "a11", road: "서울 동작구 동작대로 12-5", dong: "사당동", walk: "사당역 도보 7분" },
  { id: "a12", road: "서울 동작구 동작대로 96", dong: "사당동", walk: "사당역 도보 1분" },
  { id: "a13", road: "서울 동작구 동작대로 228", dong: "사당동", walk: "사당역 도보 7분" },
  { id: "a14", road: "서울 동작구 사당로 32", dong: "사당동", walk: "사당역 도보 8분" },
];

/** 역 검색 목업. 검색어가 없으면 이 순서대로 보여준다 */
export const mockStations: Station[] = [
  { name: "강남역" },
  { name: "역삼역" },
  { name: "선릉역" },
  { name: "삼성역" },
  { name: "잠실역" },
  { name: "수서역" },
  { name: "천호역" },
  { name: "건대입구역" },
  { name: "성수역" },
  { name: "사당역" },
  { name: "합정역" },
  { name: "홍대입구역" },
  { name: "판교역", region: "경기·인천" },
  { name: "정자역", region: "경기·인천" },
];

/** 검색어가 들어 있는 항목만 (공백 무시) */
export function matches(text: string, query: string) {
  const keyword = query.replace(/\s/g, "");
  return keyword.length > 0 && text.replace(/\s/g, "").includes(keyword);
}

/** 도로명이나 법정동에 검색어가 들어 있는 주소 */
export function searchAddresses(query: string) {
  return mockAddresses.filter((item) => matches(item.road, query) || matches(item.dong, query));
}
