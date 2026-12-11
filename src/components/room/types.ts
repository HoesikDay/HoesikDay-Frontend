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

/** 날짜 후보 */
export interface DateCandidate {
  id: string;
  /** "2026-12-10" */
  date: string;
  /** 멤버 id → 투표. 안 누른 사람은 없음 */
  votes: Record<string, Vote>;
  /** 올린 멤버 id (번개에서 "○○님이 추가"로 보여줌) */
  addedBy: string;
}

/** 장소 후보 */
export interface PlaceCandidate {
  id: string;
  place: Place;
  /** 1인 금액 (원). 모르면 null */
  price: number | null;
  /** 이동 시간 (분): 회사에서 / 내 귀가 / 귀가 평균 / 최장 */
  fromOffice: number;
  myHome: number;
  avgHome: number;
  maxHome: number;
  /** 끝나고 택시 타면 내 집까지 (원) */
  taxi: number;
  /** 투표한 멤버 id */
  voters: string[];
  addedBy: string;
}

/** "여기서 모이면 공평해요" 추천 동네 */
export interface AreaRecommendation {
  name: string;
  fromOffice: number;
  avgHome: number;
}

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
  lastTrain: string;
  members: RoomMember[];
  dates: DateCandidate[];
  places: PlaceCandidate[];
  areas: AreaRecommendation[];
  /** 확정됐으면 고른 날짜·장소 id */
  confirmed: { dateId: string; placeId: string } | null;
  /** 확정된 날짜("2026-12-18")와 장소 이름. 윗부분 확정 띠에 쓴다 (날짜·장소 후보를 몰라도 보여 줄 수 있게) */
  confirmedInfo: { date: string; placeName: string } | null;
}

export type RoomTab = "member" | "date" | "place" | "confirm";
