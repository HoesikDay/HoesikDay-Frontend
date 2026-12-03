import type { Place, PlaceCategory } from "./types";

// TODO: 가게 검색 API가 생기면 이 파일 대신 API를 부른다
// (주소·역 검색 목업은 src/lib/mockLocations.ts)

export const mockPlaces: Place[] = [
  {
    id: "p1",
    name: "역삼 숯불갈비 본가",
    category: "고기/구이",
    station: "역삼역",
    address: "서울 강남구 테헤란로 8길 12",
    walk: "역삼역 도보 3분",
  },
  {
    id: "p2",
    name: "숯불갈비 명가",
    category: "고기/구이",
    station: "강남역",
    address: "서울 강남구 강남대로 94길 20",
    walk: "강남역 도보 5분",
  },
  {
    id: "p3",
    name: "성수 수제맥주 펍",
    category: "호프/펍",
    station: "성수역",
    address: "서울 성동구 연무장길 41",
    walk: "성수역 도보 4분",
  },
  {
    id: "p4",
    name: "을지로 노가리 골목집",
    category: "호프/펍",
    station: "을지로3가역",
    address: "서울 중구 을지로 13길 5",
    walk: "을지로3가역 도보 2분",
  },
  {
    id: "p5",
    name: "역삼 이자카야 하나",
    category: "일식/이자카야",
    station: "역삼역",
    address: "서울 강남구 논현로 85길 7",
    walk: "역삼역 도보 6분",
  },
];

/** 가게 직접 입력의 "가까운 역" 목록 */
export const placeStations = [
  "강남역",
  "역삼역",
  "선릉역",
  "삼성역",
  "성수역",
  "을지로3가역",
  "을지로입구역",
  "합정역",
  "홍대입구역",
  "정자역",
];

export const placeCategories: PlaceCategory[] = [
  "고기/구이",
  "한식",
  "중식",
  "일식/이자카야",
  "양식",
  "호프/펍",
  "해산물",
  "기타",
];
