import type { Duration, Place } from "@/components/create-meeting/types";
import type { Address } from "@/types/location";
import type { MeetingType } from "@/types/meeting";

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

/** 회식방 한 개 (회식 조회 API 응답이 될 것) */
export interface Room {
  id: string;
  name: string;
  type: MeetingType;
  /** 초대 코드. 초대 링크는 /invite/{code}. 확인용 목업 방에는 없다 */
  code?: string;
  /** 이 기기 사용자의 멤버 id */
  myId: string;
  hostId: string;
  /** 초대 링크로 들어와서 아직 참여 정보를 입력하지 않았으면 false (Figma 05-01) */
  joined: boolean;
  office: Address;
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
}

export type RoomTab = "member" | "date" | "place" | "confirm";
