import type { Duration } from "./types";

const weekdays = ["일", "월", "화", "수", "목", "금", "토"];

/** Date → "2026-12-03" (로컬 시간 기준) */
export function toDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** "2026-12-06" → "12/6 (일)" */
export function formatDateChip(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  const weekday = weekdays[new Date(year, month - 1, day).getDay()];
  return `${month}/${day} (${weekday})`;
}

/** 1140 → "오후 7:00" */
export function formatKoreanTime(minutes: number) {
  const hour24 = Math.floor(minutes / 60) % 24;
  const minute = String(minutes % 60).padStart(2, "0");
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour24 < 12 ? "오전" : "오후"} ${hour12}:${minute}`;
}

/** 1290 → "21:30", 자정을 넘기면 "00:30" */
export function format24h(minutes: number) {
  const hour = Math.floor(minutes / 60) % 24;
  return `${String(hour).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/** 350 → "350m", 1200 → "1.2km" */
export function formatDistance(meters: number) {
  return meters < 1000 ? `${meters}m` : `${(meters / 1000).toFixed(1)}km`;
}

export const durationOptions: { value: Duration; label: string; minutes: number }[] = [
  { value: "2h", label: "2시간", minutes: 120 },
  { value: "2.5h", label: "2시간 반", minutes: 150 },
  { value: "3h", label: "3시간", minutes: 180 },
  // 2차까지는 넉넉하게 4시간으로 계산
  { value: "second", label: "2차까지", minutes: 240 },
];

export function endTimeLabel(startMinutes: number, duration: Duration) {
  const option = durationOptions.find((item) => item.value === duration)!;
  return format24h(startMinutes + option.minutes);
}
