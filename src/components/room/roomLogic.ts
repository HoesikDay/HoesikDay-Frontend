import {
  durationOptions,
  endTimeLabel,
  format24h,
  formatDateChip,
} from "@/components/create-meeting/format";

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

/* ── 초대 링크 ─────────────────────────── */

/**
 * 초대 링크: {프론트 주소}/invite/{code}
 */
export function inviteUrlOf(room: Room) {
  return `${window.location.origin}/invite/${room.code}`;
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

/** 날짜 후보 (서버에서 받을 때 날짜 빠른 순으로 맞춰 둔다) */
export const sortedDates = (room: Room) => room.dates;

/**
 * "가장 많이 돼요" 날짜: 필수 멤버가 모두 되는 날 중 "돼요"가 가장 많은 날 (같으면 빠른 날).
 * 아무도 "돼요"를 안 눌렀으면 없음
 */
export function bestDate(room: Room) {
  let best: DateCandidate | null = null;
  for (const date of room.dates) {
    if (date.requiredUnavailable || date.yesCount === 0) continue;
    if (!best || date.yesCount > best.yesCount) best = date;
  }
  return best;
}

/* ── 장소 투표 ─────────────────────────── */

export type PlaceSort = "votes" | "home";

/**
 * 투표순: 서버 순서 그대로 (표 많은 순 → 먼저 올린 순)
 * 귀가 편한 순: 내 귀가 시간이 짧은 순. 같으면 귀가 평균이 짧은 순.
 * 시간을 모르는 후보(집 정보가 없거나 계산 못 함)는 맨 뒤
 */
export function sortPlaces(places: PlaceCandidate[], sort: PlaceSort) {
  if (sort === "votes") return places;
  // 짧은 쪽이 앞(음수). 모르는 값(null)은 뒤로, 둘 다 모르면 같다(0)
  const compare = (a: number | null, b: number | null) =>
    a === b ? 0 : a === null ? 1 : b === null ? -1 : a - b;
  return [...places].sort((a, b) => compare(a.myHome, b.myHome) || compare(a.avgHome, b.avgHome));
}

/** 표를 가장 많이 받은 장소 (같으면 먼저 올린 것). 아무도 투표 안 했으면 없음 */
export function leadingPlace(room: Room) {
  const [top] = room.places;
  return top && top.voteCount > 0 ? top : null;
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

/** 확정 공지 문구 (방장이 복사해서 단톡방에 붙인다). 확정된 날짜·장소가 없으면 null */
export function confirmNoticeText(room: Room, inviteUrl: string) {
  const date = room.dates.find((item) => item.id === room.confirmed?.dateId);
  const place = room.places.find((item) => item.id === room.confirmed?.placeId);
  if (!date || !place) return null;
  return [
    `[${room.name}] 확정됐어요`,
    `일시: ${formatDateLong(date.date, room.startMinutes)}`,
    place.place.station
      ? `장소: ${place.place.name} (${place.place.station})`
      : `장소: ${place.place.name}`,
    `회식방: ${inviteUrl}`,
  ].join("\n");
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
 * lastTrain: 장소 후보의 내 막차 "HH:mm" (travel-times의 myLastTrain). 모르면 null을 돌려준다.
 * 막차는 밤~새벽이라 정오 전 시각("00:10")이면 다음 날로 본다
 */
export function lastTrainStatus(room: Room, lastTrain: string | null) {
  if (!lastTrain) return null;
  const [hour, minute] = lastTrain.split(":").map(Number);
  const spare = hour * 60 + minute + (hour < 12 ? 24 * 60 : 0) - endMinutes(room);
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
