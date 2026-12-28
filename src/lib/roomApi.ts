import type { Station } from "@/types/location";

import { api } from "./api";
import type { RestaurantCategory } from "./restaurantApi";
import type { DietCode } from "./userApi";

/** 회식 API (만들기·초대·참여·내 회식·상세·설정·확정). 날짜는 dateApi, 장소는 venueApi, 가는 길은 routeApi */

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

/** 회식 만들기. 방장은 내 정보에 저장된 이름·집·술 여부로 참여한다. code는 초대 링크에 쓴다 */
export function createRoom(body: CreateRoomRequest) {
  return api<{ roomId: number; code: string }>("/api/rooms", { method: "POST", body });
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

/** 못 먹는 음식 (내 정보 값) */
export interface DietTag {
  code: DietCode;
  label: string;
}

/** 회식 상세의 멤버 한 명. 집·회사는 없다 */
export interface RoomMemberResponse {
  memberId: number;
  name: string;
  host: boolean;
  required: boolean;
  /** 기본 true. 갑자기 못 가면 false ("불참") */
  attending: boolean;
  /** 이 회식에서 술을 마시는지 */
  drinks: boolean;
  dietTags: DietTag[];
  dietNote: string | null;
  /** 나인지 */
  me: boolean;
}

/** 회식 상세의 "내 정보" (본인 집 포함). 술·회사는 이 회식 값, 집·못 먹는 음식은 내 정보 값 */
export interface MyRoomMemberResponse {
  memberId: number;
  /** 집을 아직 정하지 않았으면 STA이고 둘 다 null */
  homeType: "STA" | "ADD";
  homeStation: Station | null;
  homeRoadAddress: string | null;
  officeRoadAddress: string;
  /** 예전 데이터는 null */
  officeAddressKey: string | null;
  /** 이 회식 회사의 짧은 지역 이름 */
  officeArea: string;
  attending: boolean;
  drinks: boolean;
  dietTags: DietTag[];
  dietNote: string | null;
}

/** GET /api/rooms/{roomId} 응답: 회식방 화면의 회식 정보와 멤버 */
export interface RoomDetail {
  roomId: number;
  title: string;
  type: "OFFICIAL" | "FLASH";
  /** 초대 코드 (초대 링크 /invite/{code}) */
  code: string;
  /** 내가 방장인지 */
  host: boolean;
  progress: MyRoom["progress"];
  progressLabel: string;
  startTime: string;
  endTime: string;
  duration: InvitePreview["duration"];
  durationLabel: string;
  /** 공식 회식만, 없으면 null */
  budgetPerPerson: number | null;
  /** "안 돼요" 익명 (공식 회식만). 번개는 항상 false */
  anonymous: boolean;
  confirmedDate: string | null;
  confirmedPlaceName: string | null;
  confirmedDateOptionId: number | null;
  confirmedVenueCandidateId: number | null;
  confirmedAt: string | null;
  memberCount: number;
  /** 방장 먼저, 그다음 참여한 순서 */
  members: RoomMemberResponse[];
  me: MyRoomMemberResponse;
}

/** 회식 상세. 지금 참여 중인 사람만 볼 수 있다. 참여자가 아니면(나간 사람 포함) ROOM_404 */
export function getRoomDetail(roomId: number) {
  return api<RoomDetail>(`/api/rooms/${roomId}`);
}

/** 회식 설정에서 바꿀 항목만 (보내지 않은 항목은 그대로) */
export interface UpdateRoomRequest {
  /** 지울 수 없다 (빈 값이면 400) */
  title?: string;
  /**
   * 회식 회사. 도로명·주소 키를 함께 보낸다. "회사에서 N분"·추천 동네·가게 검색 순서가 이 회사 기준으로 바뀐다.
   * 이미 참여한 멤버(방장 포함)의 "이 회식에서 출발하는 회사"는 그대로다
   */
  officeRoadAddress?: string;
  officeAddressKey?: string;
  /** "19:30" */
  startTime?: string;
  duration?: InvitePreview["duration"];
  /** 1인 예산 (원, 공식 회식만). null이면 지운다 */
  budgetPerPerson?: number | null;
  /** "안 돼요" 익명 (공식 회식만) */
  anonymous?: boolean;
}

/** 회식 설정 변경 (방장). 바뀐 회식 상세를 돌려준다. 방장이 아니면 ROOM_403_2 */
export function updateRoom(roomId: number, body: UpdateRoomRequest) {
  return api<RoomDetail>(`/api/rooms/${roomId}`, { method: "PATCH", body });
}

/** 이 회식의 내 정보 중 바꿀 항목만 (이 회식에만 저장, 내 정보 /me는 그대로). 회사는 도로명·주소 키를 함께 보낸다 */
export interface UpdateMyRoomMemberRequest {
  officeRoadAddress?: string;
  officeAddressKey?: string;
  drinks?: boolean;
  /** 갑자기 못 가면 false ("불참") */
  attending?: boolean;
}

/** 이 회식의 내 정보 변경 (회사·술·참석). 바뀐 회식 상세를 돌려준다 */
export function updateMyRoomMember(roomId: number, body: UpdateMyRoomMemberRequest) {
  return api<RoomDetail>(`/api/rooms/${roomId}/members/me`, { method: "PATCH", body });
}

/**
 * 필수 멤버 지정/해제 (방장, 공식 회식만). 바뀐 회식 상세를 돌려준다.
 * 방장이 아니면 ROOM_403_2, 번개면 ROOM_400_1, 나간 멤버면 ROOM_404_1
 */
export function setMemberRequired(roomId: number, memberId: number, required: boolean) {
  return api<RoomDetail>(`/api/rooms/${roomId}/members/${memberId}/required`, {
    method: "PATCH",
    body: { required },
  });
}

/**
 * 회식 확정 (방장). 날짜 후보·장소 후보를 함께 보낸다. 이미 확정돼 있으면 새 값으로 바꾼다.
 * 바뀐 회식 상세를 돌려주고, 멤버에게 알림이 간다.
 * 지난 날짜면 ROOM_400_2, 방장이 아니면 ROOM_403_2, 없는 후보면 VOTE_404_1·VOTE_404_2
 */
export function confirmRoom(roomId: number, dateOptionId: number, venueCandidateId: number) {
  return api<RoomDetail>(`/api/rooms/${roomId}/confirmation`, {
    method: "PUT",
    body: { dateOptionId, venueCandidateId },
  });
}

/** 확정 취소 (방장). 투표·후보 변경이 다시 열리고, 그동안의 투표는 남는다. 바뀐 회식 상세를 돌려준다 */
export function cancelConfirmation(roomId: number) {
  return api<RoomDetail>(`/api/rooms/${roomId}/confirmation`, { method: "DELETE" });
}

/** 투표한 멤버 */
export interface VoterResponse {
  memberId: number;
  name: string;
  required: boolean;
  me: boolean;
}
