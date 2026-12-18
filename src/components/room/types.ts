import type { Duration, Place } from "@/components/create-meeting/types";
import type { Address } from "@/types/location";
import type { MeetingType } from "@/types/meeting";
import type { Profile } from "@/types/profile";

/** 날짜 투표: 돼요 / 애매해요 / 안 돼요 */
export type Vote = "yes" | "maybe" | "no";

/** 멤버 동그라미 색 */
export type AvatarColor = "primary" | "pink" | "blue" | "green";

export interface RoomMember {
  id: string;
  name: string;
  color: AvatarColor;
  /** 방장이 정한 필수 멤버 (이 사람이 안 되는 날은 경고) */
  required: boolean;
  /** 참석 / 불참 */
  attending: boolean;
  drinks: boolean;
  /** 못 먹는 음식 (멤버 목록에 주황색으로). 없으면 빈 문자열 */
  dislike: string;
}

/** 투표한 멤버 (날짜 후보의 돼요·애매해요·안 돼요 목록, 미응답 목록) */
export interface Voter {
  /** 멤버 id */
  id: string;
  name: string;
  required: boolean;
  me: boolean;
}

/** 날짜 후보와 투표 현황 (GET /api/rooms/{roomId}/date-options 한 줄) */
export interface DateCandidate {
  id: string;
  /** "2026-12-10" */
  date: string;
  /** 확정된 날짜 (삭제할 수 없다) */
  confirmed: boolean;
  yesCount: number;
  maybeCount: number;
  noCount: number;
  /** 아직 응답하지 않은 인원 (참석 중인 멤버 기준) */
  noResponseCount: number;
  /** 이름을 볼 수 있는 투표자. 익명이면 애매해요는 비어 있고 안 돼요는 필수 멤버만 있다 (인원은 count로) */
  yes: Voter[];
  maybe: Voter[];
  no: Voter[];
  /** 필수 멤버 중 안 돼요가 있는지 */
  requiredUnavailable: boolean;
  /** 내 투표. 아직 안 했으면 null */
  myVote: Vote | null;
}

/** 날짜 탭에서 내가 할 수 있는 것 (서버가 정해 준다) */
export interface DateRules {
  /** 날짜 후보 추가·삭제 (공식 = 방장만, 번개 = 전원, 확정이면 false) */
  canManage: boolean;
  /** 투표 (불참이거나 확정이면 false) */
  canVote: boolean;
  /** 투표 인원 = 지금 참석 중인 멤버 수 */
  voterCount: number;
}

/** 장소 후보와 투표 현황 (GET /api/rooms/{roomId}/venue-candidates 한 줄 + 이동 시간) */
export interface PlaceCandidate {
  id: string;
  place: Place;
  /** 1인 금액 (원). 모르면 null */
  price: number | null;
  /**
   * 이동 시간 (분): 회사에서 / 내 귀가 / 귀가 평균 / 최장. 계산 방법은 Room.travel.
   * 계산할 수 없거나(집·위치 정보 없음, 경로 없음) 아직 못 받았으면 null
   */
  fromOffice: number | null;
  myHome: number | null;
  avgHome: number | null;
  maxHome: number | null;
  /** 내 막차 출발 시각 "00:10". 모르면 null */
  lastTrain: string | null;
  /** 끝나고 택시 타면 내 집까지 (원). 모르면 null */
  taxi: number | null;
  /** 표 수 (지금 참석 중인 멤버의 표만) */
  voteCount: number;
  /** 투표한 멤버 */
  voters: Voter[];
  votedByMe: boolean;
  /** 내가 지울 수 있는지 (방장은 전부, 번개는 내가 올린 것만, 확정이면 false) */
  canDelete: boolean;
  /** 확정된 장소 */
  confirmed: boolean;
  /** 올린 멤버 */
  addedBy: Voter;
}

/** 장소 탭에서 내가 할 수 있는 것 (서버가 정해 준다) */
export interface PlaceRules {
  /** 후보 추가 (공식 = 방장만, 번개 = 전원, 확정이면 false) */
  canAdd: boolean;
  /** 투표 (불참이거나 확정이면 false) */
  canVote: boolean;
}

/** "여기서 모이면 공평해요" 추천 동네 (GET /api/rooms/{roomId}/areas). 시간은 분 */
export interface AreaRecommendation {
  stationId: number;
  /** "역"이 붙지 않은 역 이름. 예) 역삼 */
  name: string;
  /** 회사에서. 회식에 회사 좌표가 없으면 null */
  fromOffice: number | null;
  /** 참석자 귀가 평균 */
  avgHome: number;
}

/**
 * 추천 동네 목록
 * - commuteMemberCount: 귀가 평균에 들어간 인원. 0이면 집 정보가 있는 참석자가 없어 추천을 못 한다
 * - null: 아직 못 받았다 (못 받으면 장소 탭에서 추천 칸을 숨긴다)
 */
export type Areas = { list: AreaRecommendation[]; commuteMemberCount: number } | null;

/** 회식방 한 개 (GET /api/rooms/{roomId} 응답을 화면 모양으로 바꾼 것, roomMapper) */
export interface Room {
  id: string;
  name: string;
  type: MeetingType;
  /** 초대 코드. 초대 링크는 /invite/{code} */
  code: string;
  /** 내 멤버 id */
  myId: string;
  hostId: string;
  /** 이 회식에서 내가 출발하는 회사. dong 자리에 "서울 강남구" 같은 짧은 지역 이름이 들어 있다 */
  office: Address;
  /**
   * 하단 "내 정보"에 보여 줄 내 정보 (이름·집·못 먹는 음식은 내 정보 값, 술은 이 회식 값).
   * 집 주소는 회식 상세 응답에 주소 키가 없어서 addressKey가 빈 문자열이다
   */
  myProfile: Profile;
  /** 시작 시간. 자정부터 몇 분 (19:00 = 1140) */
  startMinutes: number;
  duration: Duration;
  /** 1인 예산 (공식 회식만). 없으면 null */
  budget: number | null;
  /** "안 돼요" 익명 (공식 회식만, 회식 설정 토글). 없으면 꺼짐 */
  anonymous?: boolean;
  /** 내 막차 출발 시각 (가는 길 요약에 씀). 예) "00:10" */
  members: RoomMember[];
  /** 날짜 후보 (날짜 빠른 순) */
  dates: DateCandidate[];
  dateRules: DateRules;
  /** 장소 후보 (표 많은 순 → 먼저 올린 순) */
  places: PlaceCandidate[];
  placeRules: PlaceRules;
  areas: Areas;
  /** 장소 후보 이동 시간 상태 (후보마다 따로가 아니라 한 번에 받는다) */
  travel: TravelState;
  /** 회식 날짜가 지났다 (서버 progress DONE). 가는 길을 찾지 않는다 */
  done: boolean;
  /** 확정됐으면 고른 날짜·장소 id */
  confirmed: { dateId: string; placeId: string } | null;
  /** 확정된 날짜("2026-12-18")와 장소 이름. 윗부분 확정 띠에 쓴다 (날짜·장소 후보를 몰라도 보여 줄 수 있게) */
  confirmedInfo: { date: string; placeName: string } | null;
}

export type RoomTab = "member" | "date" | "place" | "confirm";

/**
 * 장소 후보 이동 시간 상태
 * - kakao: 카카오 대중교통 가장 빠른 경로 (걷기·버스 포함, 기다리는 시간 제외)
 * - estimate: 서버 추정 (역 사이 지하철 시간만, 실제보다 짧다). 화면에 "추정"을 표시한다
 * - loading: 받는 중 (회식방은 먼저 띄우고 이동 시간은 뒤에서 받는다)
 * - failed: 못 받음
 */
export type TravelState = "kakao" | "estimate" | "loading" | "failed";
