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

/** 초대 미리보기의 장소 후보: 이름·종류·역만 (표 수·투표자·올린 사람·금액·지도 링크 없음) */
export interface VenueCandidatePreview {
  name: string;
  category: RestaurantCategory;
  /** "역" 없는 이름. 검색한 가게가 2km 안에 역이 없으면 null */
  station: { stationId: number; name: string } | null;
}

/** GET /api/rooms/invite/{code} 응답: 참여 전에 보는 회식 정보 (멤버 목록은 없다) */
export interface InvitePreview {
  title: string;
  type: CreateRoomRequest["type"];
  hostName: string;
  hostOfficeRoadAddress: string;
  /** 예전 데이터면 null → 회사를 다시 검색하게 한다 */
  hostOfficeAddressKey: string | null;
  /** 예) 서울 강남구 */
  hostOfficeArea: string;
  /** "19:30" */
  startTime: string;
  /** "22:30" */
  endTime: string;
  duration: CreateRoomRequest["duration"];
  /** 예) 3시간 */
  durationLabel: string;
  memberCount: number;
  /** 확정됐으면 "2026-12-18", 아니면 null */
  confirmedDate: string | null;
  confirmedPlaceName: string | null;
  /** 날짜 후보 "2026-12-18", 날짜순. 확정됐거나 없으면 [] (null은 오지 않는다) */
  dateOptions: string[];
  /** 장소 후보, 올린 순서. 확정됐거나 없으면 [] (null은 오지 않는다) */
  venueCandidates: VenueCandidatePreview[];
  /** 토큰을 보냈으면 true/false, 안 보냈으면 null */
  alreadyJoined: boolean | null;
  /** 이미 참여 중이면 회식 번호, 아니면 null */
  roomId: number | null;
}

/** 초대 미리보기. 토큰 없이도 부를 수 있다 (있으면 alreadyJoined를 알려 준다). 없는 코드면 ROOM_404 */
export function getInvitePreview(code: string) {
  return api<InvitePreview>(`/api/rooms/invite/${encodeURIComponent(code)}`);
}

/** 초대 링크로 참여할 때 보내는 이 회식의 회사·술 여부 (내 정보가 먼저 저장돼 있어야 한다) */
export interface JoinRoomRequest {
  officeRoadAddress: string;
  officeAddressKey: string;
  drinks: boolean;
}

/** 초대 링크로 참여. 이미 참여 중이면 ROOM_409, 없는 코드면 ROOM_404 */
export function joinRoomByInvite(code: string, body: JoinRoomRequest) {
  return api<{ roomId: number }>(`/api/rooms/invite/${encodeURIComponent(code)}/members`, {
    method: "POST",
    body,
  });
}

/** GET /api/rooms 응답 한 줄: 홈 "내 회식" 목록. 지금 참여 중인 회식만 온다 (나간·삭제된 회식 제외) */
export interface MyRoom {
  roomId: number;
  title: string;
  type: "OFFICIAL" | "FLASH";
  /** 내가 방장인지 */
  host: boolean;
  /** 진행 중(미확정) / 확정(날짜 안 지남, 당일 포함) / 완료(확정 날짜 지남) */
  progress: "PLANNING" | "CONFIRMED" | "DONE";
  progressLabel: string;
  /** **내가** 이 회식에 설정한 회사의 짧은 지역 이름 (사람마다 다를 수 있다) */
  officeArea: string;
  /** "19:30" */
  startTime: string;
  /** "2026-12-18". 확정 전이면 null */
  confirmedDate: string | null;
  confirmedPlaceName: string | null;
}

/**
 * 내 회식 목록. 순서는 서버가 정한다: 진행 중(최근 참여 순) → 확정(가까운 날짜 순) → 완료(최근 날짜 순).
 * 탭(전체·내가 만든·초대받은)은 전체를 한 번 받아 host로 나눈다
 */
export function getMyRooms() {
  return api<MyRoom[]>("/api/rooms?filter=ALL");
}

/** 회식 삭제 (방장만). 방장이 아니면 ROOM_403_2, 이미 없으면 ROOM_404 */
export function requestDeleteRoom(roomId: number) {
  return api<null>(`/api/rooms/${roomId}`, { method: "DELETE" });
}

/** 회식방 나가기 (멤버만). 방장이면 ROOM_403_1, 이미 없으면 ROOM_404. 이 회식의 내 날짜 투표도 지워진다 */
export function requestLeaveRoom(roomId: number) {
  return api<null>(`/api/rooms/${roomId}/members/me`, { method: "DELETE" });
}
