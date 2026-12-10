import type { Address } from "@/types/location";
import type { MeetingType } from "@/types/meeting";

/** 회사 주소 (주소 검색 결과 한 줄) */
export type CompanyAddress = Address;

/** 음식 종류 (화면에 보여줄 순서) */
export const placeCategories = [
  "고기/구이",
  "한식",
  "중식",
  "일식/이자카야",
  "양식",
  "호프/펍",
  "해산물",
  "기타",
] as const;
export type PlaceCategory = (typeof placeCategories)[number];

/** 가게 (검색 결과 또는 직접 입력) */
export interface Place {
  id: string;
  name: string;
  category: PlaceCategory;
  /** 가까운 역. 예) 역삼역. 검색한 가게 2km 안에 역이 없으면 null */
  station: string | null;
  /** 검색으로 찾은 가게만 있음. 장소 후보로 올릴 때 서버에 보낸다 */
  restaurantId?: number;
  /** 검색으로 찾은 가게만 있음 */
  address?: string;
  /** 검색으로 찾은 가게만 있음. 회사에서의 직선 거리 (m) */
  distanceMeters?: number;
  /** 직접 입력한 가게만 있음. 고른 역의 ID로, 장소 후보로 올릴 때 서버에 보낸다 */
  stationId?: number;
  mapUrl?: string;
}

export type Duration = "2h" | "2.5h" | "3h" | "second";

/** 회식 만들기 화면에서 입력 중인 값 전체 (서버로 보낼 요청 본문이 될 것) */
export interface MeetingDraft {
  type: MeetingType;
  name: string;
  address: CompanyAddress | null;
  /** 장소 후보 */
  places: Place[];
  /** 후보 날짜들 "2026-12-03" 형식, 날짜순 정렬 */
  dates: string[];
  /** 시작 시간. 자정부터 몇 분인지 (오후 7:00 = 19 * 60) */
  startMinutes: number;
  duration: Duration;
  /** 1인당 예산 (원, 공식 회식만). 안 적으면 null */
  budget: number | null;
}
