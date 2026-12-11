import {
  durationOptions,
  endTimeLabel,
  format24h,
  formatDateChip,
} from "@/components/create-meeting/format";
import type { Place } from "@/components/create-meeting/types";

import type {
  AvatarColor,
  DateCandidate,
  PlaceCandidate,
  Room,
  RoomMember,
  RoomTab,
} from "./types";

/* ── 역할·권한 ─────────────────────────── */

export const isHost = (room: Room) => room.hostId === room.myId;

/**
 * 날짜·장소 후보를 올릴 수 있는지.
 * 공식 회식은 방장만, 번개는 참여한 사람 누구나 (Figma 07N)
 */
export const canAddCandidate = (room: Room) =>
  isHost(room) || (room.type === "flash" && room.joined);

/** 후보를 지울 수 있는지: 방장은 전부, 번개에서는 내가 올린 것만 */
export const canDeleteCandidate = (room: Room, addedBy: string) =>
  isHost(room) || (room.type === "flash" && addedBy === room.myId);

/**
 * 장소 후보 한 개 새로 만들기 (장소 탭 "후보 추가" 시트, 동네 가게 책갈피에서 같이 씀).
 * TODO: POST /api/rooms/{roomId}/venue-candidates 로 바꾸기. 이동 시간·택시비는 서버가 계산
 */
export function newPlaceCandidate(
  room: Room,
  place: Place,
  price: number | null = null,
): PlaceCandidate {
  const index = room.places.length;
  return {
    id: `pc-${Date.now()}`,
    place,
    price,
    // 지금은 그럴듯한 숫자
    fromOffice: 10 + index * 7,
    myHome: 25 + index * 6,
    avgHome: 50 + index * 3,
    maxHome: 85 + index * 5,
    taxi: 9000 + index * 2500,
    voters: [],
    addedBy: room.myId,
  };
}

/* ── 초대 링크 ─────────────────────────── */

/**
 * 초대 링크: {프론트 주소}/invite/{code}.
 * 초대 코드가 없는 확인용 목업 방은 회식방 주소로 대신한다
 */
export function inviteUrlOf(room: Room) {
  const path = room.code ? `/invite/${room.code}` : `/meetings/${room.id}`;
  return window.location.origin + path;
}

/* ── 탭 ─────────────────────────────── */

/** 탭 이름. 번개는 "일정" 대신 "날짜" (정산 탭은 보류) */
export function tabsOf(room: Room): { key: RoomTab; label: string }[] {
  return [
    { key: "member", label: "멤버" },
    { key: "date", label: room.type === "official" ? "일정" : "날짜" },
    { key: "place", label: "장소" },
    { key: "confirm", label: "확정" },
  ];
}

export const roomTabs: RoomTab[] = ["member", "date", "place", "confirm"];

/* ── 날짜 투표 ─────────────────────────── */

/** 날짜 후보 하나의 투표 결과 (멤버 순서대로) */
export function tallyDate(date: DateCandidate, members: RoomMember[]) {
  const byVote = (vote: string) => members.filter((member) => date.votes[member.id] === vote);
  const no = byVote("no");
  return {
    yes: byVote("yes"),
    maybe: byVote("maybe"),
    no,
    /** 필수 멤버 중 "안 돼요"를 누른 사람 수 */
    requiredNo: no.filter((member) => member.required).length,
  };
}

/** 날짜순 정렬 */
export const sortedDates = (room: Room) =>
  [...room.dates].sort((a, b) => a.date.localeCompare(b.date));

/**
 * "가장 많이 돼요" 날짜: 필수 멤버가 모두 되는 날 중 "돼요"가 가장 많은 날 (같으면 빠른 날).
 * 아무도 "돼요"를 안 눌렀으면 없음
 */
export function bestDate(room: Room) {
  let best: { date: DateCandidate; yes: number } | null = null;
  for (const date of sortedDates(room)) {
    const tally = tallyDate(date, room.members);
    if (tally.requiredNo > 0 || tally.yes.length === 0) continue;
    if (!best || tally.yes.length > best.yes) best = { date, yes: tally.yes.length };
  }
  return best?.date ?? null;
}

/* ── 장소 투표 ─────────────────────────── */

export type PlaceSort = "votes" | "home";

/** 투표순(표 많은 순) / 귀가 편한 순(귀가 평균이 짧은 순) */
export function sortPlaces(places: PlaceCandidate[], sort: PlaceSort) {
  return [...places].sort((a, b) =>
    sort === "votes" ? b.voters.length - a.voters.length : a.avgHome - b.avgHome,
  );
}

/** 표를 가장 많이 받은 장소. 아무도 투표 안 했으면 없음 */
export function leadingPlace(room: Room) {
  const [top] = sortPlaces(room.places, "votes");
  return top && top.voters.length > 0 ? top : null;
}

/* ── 표시 문구 ─────────────────────────── */

const weekdays = ["일", "월", "화", "수", "목", "금", "토"];

/** 45000 → "₩45,000" */
export const formatWon = (amount: number) => `₩${amount.toLocaleString("ko-KR")}`;

/** "2026-12-10" → "12/10 (목)" */
export const formatDateShort = formatDateChip;

/** "2026-12-10" + 1140 → "12월 10일 (목) 저녁 7시" */
export function formatDateLong(key: string, startMinutes: number) {
  const [year, month, day] = key.split("-").map(Number);
  const weekday = weekdays[new Date(year, month - 1, day).getDay()];
  const hour24 = Math.floor(startMinutes / 60) % 24;
  const minute = startMinutes % 60;
  const period = hour24 < 12 ? "오전" : hour24 < 18 ? "오후" : "저녁";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${month}월 ${day}일 (${weekday}) ${period} ${hour12}시${minute ? ` ${minute}분` : ""}`;
}

/** "역삼동 출발 · 19:00~21:30 · 6명 참여 · 1인 ₩50,000" (예산은 공식 회식만) */
export function summaryLine(room: Room) {
  const parts = [
    `${room.office.dong} 출발`,
    `${format24h(room.startMinutes)}~${endTimeLabel(room.startMinutes, room.duration)}`,
    `${room.members.length}명 참여`,
  ];
  if (room.type === "official" && room.budget) parts.push(`1인 ${formatWon(room.budget)}`);
  return parts.join(" · ");
}

/** 멤버 이름. 내 이름은 이 기기에 저장된 내 정보로 */
export const memberName = (room: Room, member: RoomMember, myName: string) =>
  member.id === room.myId ? myName : member.name;

/** "박대리님이 추가" / "내가 추가" (번개) */
export function addedByLabel(room: Room, addedBy: string) {
  if (addedBy === room.myId) return "내가 추가";
  const member = room.members.find((item) => item.id === addedBy);
  return member ? `${member.name}님이 추가` : "";
}

export const avatarColorClass: Record<AvatarColor, string> = {
  primary: "bg-primary",
  pink: "bg-avatar-pink",
  blue: "bg-avatar-blue",
  green: "bg-green",
};

/** 멤버 목록 순서: 방장 → 나 → 나머지 */
export function orderedMembers(room: Room) {
  const rank = (member: RoomMember) =>
    member.id === room.hostId ? 0 : member.id === room.myId ? 1 : 2;
  return [...room.members].sort((a, b) => rank(a) - rank(b));
}

/* ── 시간·막차 ─────────────────────────── */

/** 회식이 끝나는 시각. 자정을 넘기면 1440보다 커진다 (23:00 + 3시간 = 1560 = 다음 날 02:00) */
export function endMinutes(room: Room) {
  return (
    room.startMinutes + durationOptions.find((option) => option.value === room.duration)!.minutes
  );
}

/** 이만큼 이하로 남으면 "막차 임박" (주황) */
export const LAST_TRAIN_SOON_MINUTES = 30;

/**
 * 끝나는 시각 기준 막차 상태 (Figma 09-01 여유 / 09-04 임박 / 09-05 끊김).
 * 막차는 밤~새벽이라 정오 전 시각("00:10")이면 다음 날로 본다
 */
export function lastTrainStatus(room: Room) {
  const [hour, minute] = room.lastTrain.split(":").map(Number);
  const lastTrain = hour * 60 + minute + (hour < 12 ? 24 * 60 : 0);
  const spare = lastTrain - endMinutes(room);
  const kind: "ok" | "soon" | "missed" =
    spare < 0 ? "missed" : spare <= LAST_TRAIN_SOON_MINUTES ? "soon" : "ok";
  return { kind, spare };
}

/** 160 → "2시간 40분" */
export function formatSpan(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest}분`;
  return rest ? `${hours}시간 ${rest}분` : `${hours}시간`;
}
