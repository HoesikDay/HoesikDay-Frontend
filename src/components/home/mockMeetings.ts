import type { MeetingSummary } from "@/types/meeting";

/**
 * API 연결 전까지 쓰는 임시 데이터 (Figma 02-14 기준 + 완료 회식 2개).
 * 완료 회식은 방장(삭제)·참석자(나가기)를 둘 다 확인할 수 있게 하나씩 넣었다.
 */
export const mockMeetings: MeetingSummary[] = [
  {
    id: "1",
    name: "12월 팀 송년회",
    type: "official",
    status: "ongoing",
    role: "host",
    dateLabel: null,
    place: "석암생소금구이",
  },
  {
    id: "2",
    name: "오늘 성수 번개 🍺",
    type: "flash",
    status: "confirmed",
    role: "guest",
    dateLabel: "11/27 (금) 19:30",
    place: "석암생소금구이",
  },
  {
    id: "3",
    name: "을지로 금요 번개",
    type: "flash",
    status: "confirmed",
    role: "host",
    dateLabel: "11/26 (목) 19:00",
    place: "석암생소금구이",
  },
  {
    id: "4",
    name: "11월 팀 회식",
    type: "official",
    status: "done",
    role: "host",
    dateLabel: "11/20 (목)",
    place: "역삼 숯불갈비 본가",
  },
  {
    id: "5",
    name: "판교 퇴근 번개",
    type: "flash",
    status: "done",
    role: "guest",
    dateLabel: "11/14 (금)",
    place: "강남 이자카야 하루",
  },
];
