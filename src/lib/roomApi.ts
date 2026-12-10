import { api } from "./api";
import type { RestaurantCategory } from "./restaurantApi";

/** 회식 API */

/** POST /api/rooms 요청. 날짜·장소 후보는 회식을 만든 뒤 따로 올린다 */
export interface CreateRoomRequest {
  type: "OFFICIAL" | "FLASH";
  title: string;
  officeRoadAddress: string;
  officeAddressKey: string;
  /** "19:00" */
  startTime: string;
  duration: "TWO_HOURS" | "TWO_HALF_HOURS" | "THREE_HOURS" | "SECOND_ROUND";
  /** 1인당 예산 (원, 공식 회식만). 없으면 null */
  budgetPerPerson: number | null;
}

/** 장소 후보: 검색한 가게는 restaurantId만, 직접 입력은 이름·역·종류. 섞어 보내면 400 */
export type VenueCandidateRequest =
  | { restaurantId: number }
  | { name: string; stationId: number; category: RestaurantCategory; mapUrl?: string };

/** 회식 만들기. 방장은 내 정보에 저장된 이름·집·술 여부로 참여한다. code는 초대 링크에 쓴다 */
export function createRoom(body: CreateRoomRequest) {
  return api<{ roomId: number; code: string }>("/api/rooms", { method: "POST", body });
}

/** 날짜 후보 올리기. date는 "2026-12-18" */
export function addDateOption(roomId: number, date: string) {
  return api<unknown>(`/api/rooms/${roomId}/date-options`, { method: "POST", body: { date } });
}

/** 장소 후보 올리기 */
export function addVenueCandidate(roomId: number, body: VenueCandidateRequest) {
  return api<unknown>(`/api/rooms/${roomId}/venue-candidates`, { method: "POST", body });
}
