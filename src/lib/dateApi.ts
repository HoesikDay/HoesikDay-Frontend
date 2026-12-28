import { api } from "./api";
import type { VoterResponse } from "./roomApi";

/** 날짜 후보·투표 API */

/** 날짜 후보 올리기. date는 "2026-12-18" */
export function addDateOption(roomId: number, date: string) {
  return api<DateOptionsResponse>(`/api/rooms/${roomId}/date-options`, {
    method: "POST",
    body: { date },
  });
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
