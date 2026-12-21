import { api } from "./api";
import type { Restaurant, RestaurantCategory } from "./restaurantApi";
import type { VoterResponse } from "./roomApi";

/** 장소 후보·투표·이동 시간·추천 동네 API */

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

/** 장소 후보 올리기. 이미 후보인 가게면 VOTE_409_4, 확정 중이면 VOTE_409_6 */
export function addVenueCandidate(roomId: number, body: VenueCandidateRequest) {
  return api<VenueCandidatesResponse>(`/api/rooms/${roomId}/venue-candidates`, {
    method: "POST",
    body,
  });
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
