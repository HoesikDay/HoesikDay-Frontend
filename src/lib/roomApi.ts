import type { Station } from "@/types/location";

import { api } from "./api";
import type { Restaurant, RestaurantCategory } from "./restaurantApi";
import type { DietCode } from "./userApi";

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
  | { restaurantId: number; pricePerPerson?: number; mapUrl?: string }
  | {
      name: string;
      stationId: number;
      category: RestaurantCategory;
      pricePerPerson?: number;
      mapUrl?: string;
    };

/** 회식 만들기. 방장은 내 정보에 저장된 이름·집·술 여부로 참여한다. code는 초대 링크에 쓴다 */
export function createRoom(body: CreateRoomRequest) {
  return api<{ roomId: number; code: string }>("/api/rooms", { method: "POST", body });
}

/** 날짜 후보 올리기. date는 "2026-12-18" */
export function addDateOption(roomId: number, date: string) {
  return api<DateOptionsResponse>(`/api/rooms/${roomId}/date-options`, {
    method: "POST",
    body: { date },
  });
}

/** 장소 후보 올리기. 이미 후보인 가게면 VOTE_409_4, 확정 중이면 VOTE_409_6 */
export function addVenueCandidate(roomId: number, body: VenueCandidateRequest) {
  return api<VenueCandidatesResponse>(`/api/rooms/${roomId}/venue-candidates`, {
    method: "POST",
    body,
  });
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

/** 날짜 투표: 돼요 / 애매해요 / 안 돼요 */
export type DateAnswer = "YES" | "MAYBE" | "NO";

/** 날짜 후보 하나와 투표 현황 */
export interface DateOptionResponse {
  dateOptionId: number;
  /** "2026-12-18" */
  date: string;
  /** 확정된 날짜 (삭제할 수 없다) */
  confirmed: boolean;
  yesCount: number;
  maybeCount: number;
  noCount: number;
  /** 아직 응답하지 않은 인원 (참석 중인 멤버 기준) */
  noResponseCount: number;
  yesMembers: VoterResponse[];
  /** 익명 회식이면 빈 목록 (인원은 maybeCount) */
  maybeMembers: VoterResponse[];
  /** 익명 회식이면 필수 멤버만 (인원은 noCount) */
  noMembers: VoterResponse[];
  /** 필수 멤버 중 안 돼요가 있는지 (익명이어도 알려 준다) */
  requiredMemberUnavailable: boolean;
  /** 내 응답. 아직 안 했으면 null */
  myAnswer: DateAnswer | null;
}

/** 날짜 후보 목록 응답. 추가·삭제·투표 API도 바뀐 목록 전체를 이 모양으로 돌려준다 */
export interface DateOptionsResponse {
  /** "안 돼요" 익명 (공식 회식, 회식 설정) */
  anonymous: boolean;
  /** 확정된 동안은 추가·삭제·투표를 할 수 없다 */
  roomConfirmed: boolean;
  /** 날짜 후보를 추가·삭제할 수 있는지 (공식 = 방장만, 번개 = 전원, 확정이면 false) */
  canManageOptions: boolean;
  /** 투표할 수 있는지 (불참이거나 확정이면 false) */
  canVote: boolean;
  /** 투표 인원 = 지금 참석 중인 멤버 수 */
  voterCount: number;
  /** 돼요 많은 순 → 애매해요 적은 순 → 날짜 빠른 순 */
  options: DateOptionResponse[];
}

/** 날짜 후보와 투표 현황 */
export function getDateOptions(roomId: number) {
  return api<DateOptionsResponse>(`/api/rooms/${roomId}/date-options`);
}

/** 날짜 후보 삭제. 확정 중이면 VOTE_409_6, 이미 없으면 VOTE_404_1 */
export function deleteDateOption(roomId: number, dateOptionId: number) {
  return api<DateOptionsResponse>(`/api/rooms/${roomId}/date-options/${dateOptionId}`, {
    method: "DELETE",
  });
}

/** 날짜 투표 (처음·변경 모두). 불참 중이면 VOTE_409_3, 확정 중이면 VOTE_409_6 */
export function voteDateOption(roomId: number, dateOptionId: number, answer: DateAnswer) {
  return api<DateOptionsResponse>(`/api/rooms/${roomId}/date-options/${dateOptionId}/votes/me`, {
    method: "PUT",
    body: { answer },
  });
}

/** 날짜 투표 취소 (미응답으로) */
export function cancelDateVote(roomId: number, dateOptionId: number) {
  return api<DateOptionsResponse>(`/api/rooms/${roomId}/date-options/${dateOptionId}/votes/me`, {
    method: "DELETE",
  });
}

/** 이 날짜에 아직 응답하지 않은 멤버 (방장 먼저 → 참여 순서, 불참 멤버 제외) */
export function getDateNonVoters(roomId: number, dateOptionId: number) {
  return api<VoterResponse[]>(`/api/rooms/${roomId}/date-options/${dateOptionId}/non-voters`);
}

/** 장소 후보 하나와 투표 현황 */
export interface VenueCandidateResponse {
  candidateId: number;
  /** 검색으로 고른 가게만. 직접 입력했거나 폐업 처리됐으면 null */
  restaurantId: number | null;
  name: string;
  category: RestaurantCategory;
  /** 검색으로 고른 가게만 */
  roadAddress: string | null;
  /** 가까운 역 ("역" 없는 이름). 없으면 null */
  station: { stationId: number; name: string } | null;
  /** 1인 예상 금액 (원). 모르면 null */
  pricePerPerson: number | null;
  mapUrl: string | null;
  /** 후보를 올린 멤버 (나간 멤버도 이름은 있다) */
  addedBy: VoterResponse;
  addedAt: string;
  /** 표 수 (지금 참석 중인 멤버의 표만) */
  voteCount: number;
  /** 투표한 멤버 (방장 먼저 → 참여한 순서) */
  voters: VoterResponse[];
  votedByMe: boolean;
  /** 방장은 전부, 번개는 내가 올린 후보만, 확정된 회식이면 false */
  canDelete: boolean;
  confirmed: boolean;
}

/** 장소 후보 목록 응답. 추가·삭제·투표 API도 바뀐 목록 전체를 이 모양으로 돌려준다 */
export interface VenueCandidatesResponse {
  roomConfirmed: boolean;
  /** 장소 후보를 올릴 수 있는지 (공식 = 방장만, 번개 = 전원, 확정이면 false) */
  canAdd: boolean;
  /** 투표할 수 있는지 (불참이거나 확정이면 false) */
  canVote: boolean;
  /** 투표 인원 = 지금 참석 중인 멤버 수 */
  voterCount: number;
  /** 표 많은 순 → 먼저 올린 순 */
  candidates: VenueCandidateResponse[];
}

/** 장소 후보와 투표 현황 */
export function getVenueCandidates(roomId: number) {
  return api<VenueCandidatesResponse>(`/api/rooms/${roomId}/venue-candidates`);
}

/** 장소 후보 삭제. 번개에서 남이 올린 후보면 VOTE_403_1 */
export function deleteVenueCandidate(roomId: number, candidateId: number) {
  return api<VenueCandidatesResponse>(`/api/rooms/${roomId}/venue-candidates/${candidateId}`, {
    method: "DELETE",
  });
}

/** 장소 투표 (👍). 여러 후보에 투표할 수 있다. 불참 중이면 VOTE_409_3 */
export function voteVenueCandidate(roomId: number, candidateId: number) {
  return api<VenueCandidatesResponse>(
    `/api/rooms/${roomId}/venue-candidates/${candidateId}/votes/me`,
    { method: "PUT" },
  );
}

/** 장소 투표 취소 */
export function cancelVenueVote(roomId: number, candidateId: number) {
  return api<VenueCandidatesResponse>(
    `/api/rooms/${roomId}/venue-candidates/${candidateId}/votes/me`,
    { method: "DELETE" },
  );
}

/** 장소 후보 하나의 이동 시간(분)·내 막차. 계산할 수 없는 값은 null (계산 방법은 응답의 source). 택시비는 가는 길 API(HOME) */
export interface VenueTravelTimeResponse {
  candidateId: number;
  /** 회사 → 장소 */
  fromOfficeMinutes: number | null;
  /** 장소 → 내 집 */
  myCommuteMinutes: number | null;
  /** 참석자 귀가 평균 */
  averageCommuteMinutes: number | null;
  /** 참석자 귀가 최장 */
  longestCommuteMinutes: number | null;
  /** 평균·최장에 들어간 참석자 수 */
  commuteMemberCount: number;
  /** 내 막차 출발 시각 "HH:mm" */
  myLastTrain: string | null;
}

/**
 * 이동 시간 출처. 한 응답의 후보는 모두 같다.
 * - KAKAO: 카카오 대중교통 가장 빠른 경로 (걷기·버스 포함, 기다리는 시간 제외). 확정 전 회식
 * - ESTIMATE: 서버 추정 (역 사이 지하철 시간만, 실제보다 짧다). 확정된 회식, 카카오 한도·장애 때
 */
export type TravelTimeSource = "KAKAO" | "ESTIMATE";

export interface VenueTravelTimesResponse {
  source: TravelTimeSource;
  candidates: VenueTravelTimeResponse[];
}

/**
 * 장소 후보별 이동 시간. 장소 후보 목록과 candidateId로 합친다.
 * 확정 전 회식은 서버가 카카오를 불러서 몇 초 걸릴 수 있다 (카카오가 10초 넘게 늦으면 추정으로 온다).
 * 그래서 시간 제한을 기본(10초)보다 길게 둔다: 서버가 추정으로 바꿔 답하기 전에 끊지 않게
 */
export function getVenueTravelTimes(roomId: number) {
  return api<VenueTravelTimesResponse>(`/api/rooms/${roomId}/venue-candidates/travel-times`, {
    timeoutMs: 15_000,
  });
}

/* ── 추천 동네 ── */

/** 추천 동네 한 곳 (지하철역 묶음). 시간은 역 사이 지하철 시간만 센 추정치 (분) */
export interface AreaResponse {
  /** 대표 역 ID. 동네 가게 목록에 쓴다 */
  stationId: number;
  /** "역"이 붙지 않은 역 이름 */
  name: string;
  /** 회사 가까운 역 → 이 역. 회식에 회사 좌표가 없으면 null */
  fromOfficeMinutes: number | null;
  /** 이 역 → 참석자 집 역 평균 */
  averageCommuteMinutes: number;
  /** 이 역 → 참석자 집 역 최장 */
  longestCommuteMinutes: number;
}

export interface AreasResponse {
  /** 귀가 평균에 들어간 인원 (참석 중 + 집 정보 있음). 0이면 areas가 비어 있다 */
  commuteMemberCount: number;
  /** 귀가 평균 짧은 순 → 최장 짧은 순, 최대 5곳 */
  areas: AreaResponse[];
}

/** 참석자가 집에 가기 편한 동네 (참여 중인 회식만) */
export function getAreas(roomId: number) {
  return api<AreasResponse>(`/api/rooms/${roomId}/areas`);
}

/** 동네 가게 한 곳. distanceMeters는 기준 역에서의 직선 거리 */
export interface AreaRestaurantResponse extends Restaurant {
  /** 이미 이 회식의 장소 후보인지 (다시 올리면 409) */
  added: boolean;
}

export interface AreaRestaurantsResponse {
  /** 기준 역 (요청한 역 묶음의 대표 역) */
  station: { stationId: number; name: string };
  page: number;
  hasNext: boolean;
  /** 내가 장소 후보를 올릴 수 있는지 (공식 = 방장만, 번개 = 전원, 확정 중이면 false) */
  canAdd: boolean;
  restaurants: AreaRestaurantResponse[];
}

/**
 * 역에서 1km 안 가게를 역에서 가까운 순으로 20건씩 (참여 중인 회식만).
 * query: 가게 이름 검색, category: 음식 종류. 둘 다 없으면 전체. 없는 역이면 404 TRANSIT_404_1
 */
export function getAreaRestaurants(
  roomId: number,
  stationId: number,
  {
    query = "",
    category = null,
    page = 1,
  }: {
    query?: string;
    category?: RestaurantCategory | null;
    page?: number;
  } = {},
) {
  const params = new URLSearchParams({ page: String(page) });
  if (query) params.set("query", query);
  if (category) params.set("category", category);
  return api<AreaRestaurantsResponse>(
    `/api/rooms/${roomId}/areas/${stationId}/restaurants?${params}`,
  );
}

/* ── 가는 길 (확정 탭) ── */

/** 경로 한 구간. 걷기(WALK)에는 노선·정거장 칸이 null */
export interface RouteLegResponse {
  kind: "WALK" | "SUBWAY" | "BUS";
  /** 분. 구간을 모두 더하면 경로의 minutes */
  minutes: number;
  distanceMeters: number;
  /** 노선 이름 (9호선, 4312 등) */
  lineName: string | null;
  /** 노선 종류 (지하철 일반·급행, 버스 간선·지선·마을·광역·직행·심야 등) */
  lineType: string | null;
  /** 같은 구간에 탈 수 있는 다른 노선 수 ("147 외 2대"의 2) */
  otherLineCount: number;
  boardStop: string | null;
  alightStop: string | null;
  /** 타고 가는 역·정류장 수 (탄 곳 제외) */
  stopCount: number | null;
}

/** 경로 하나 */
export interface RouteResponse {
  type: "SUBWAY" | "BUS" | "BUS_AND_SUBWAY";
  /** 총 시간 (분, 걷는 시간 포함, 기다리는 시간 제외) */
  minutes: number;
  distanceMeters: number;
  transfers: number;
  /** 요금 (원). 하나로 정해지면 min = max. 카카오가 안 주면 null */
  fare: { min: number; max: number } | null;
  legs: RouteLegResponse[];
}

/**
 * 확정 장소 → 내 집 택시비. 회식이 끝나는 시각에 탄다고 보고 계산한다 (심야 할증 포함, 100원 단위).
 * KAKAO: 카카오모빌리티 요금(실제 도로·그 시각의 막힘), ESTIMATE: 직선거리로 어림 (화면에 "추정")
 */
export interface TaxiFareResponse {
  fare: number;
  source: "KAKAO" | "ESTIMATE";
}

export interface RoutesResponse {
  /** 카카오맵 길찾기 링크 */
  mapUrl: string;
  /** 총 시간 짧은 순 (첫 번째가 최적). 없으면 [] */
  routes: RouteResponse[];
  /** 집에 가는 길(HOME)만 있다. PLACE이거나 못 받았으면 null (예전 서버는 이 값이 없다) */
  taxi?: TaxiFareResponse | null;
}

/**
 * 가는 길 (카카오 대중교통 길찾기, 부르는 시점 기준).
 * PLACE = 내 출발 회사 → 확정 장소, HOME = 확정 장소 → 내 집.
 * 확정 전 409 ROUTE_409, 지난 회식 409 ROUTE_409_2, 집 없음 400 ROUTE_400_1, 위치 모름 400 ROUTE_400_2,
 * 카카오 장애·오늘 한도 초과 503 ROUTE_503
 */
export function getRoutes(roomId: number, to: "PLACE" | "HOME") {
  return api<RoutesResponse>(`/api/rooms/${roomId}/routes?to=${to}`);
}
