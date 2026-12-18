"use client";

import { useCallback, useEffect, useState } from "react";

import { formatDateChip } from "@/components/create-meeting/format";
import { errorMessage } from "@/lib/api";
import { getMyRooms, type MyRoom } from "@/lib/roomApi";
import { getToken } from "@/lib/token";
import type { MeetingStatus, MeetingSummary } from "@/types/meeting";

const statuses: Record<MyRoom["progress"], MeetingStatus> = {
  PLANNING: "ongoing",
  CONFIRMED: "confirmed",
  DONE: "done",
};

/** 서버 목록 한 줄 → 홈 화면 한 줄 */
export function toMeetingSummary(room: MyRoom): MeetingSummary {
  const confirmed = room.confirmedDate && room.confirmedPlaceName;
  // 아이콘만으로는 종류를 모를 수 있어 글자로도 붙인다 (회식방 위쪽 이름표와 같은 말)
  const typeLabel = room.type === "OFFICIAL" ? "공식 회식" : "번개";
  return {
    id: String(room.roomId),
    name: room.title,
    type: room.type === "OFFICIAL" ? "official" : "flash",
    status: statuses[room.progress],
    role: room.host ? "host" : "guest",
    // 확정: "번개 · 12월 24일 18:00" (장소는 회식방에서 본다) / 조율 중: "공식 회식 · 일정 조율 중"
    subtitle: confirmed
      ? `${typeLabel} · ${formatDateChip(room.confirmedDate!)} ${room.startTime}`
      : `${typeLabel} · 일정 조율 중`,
  };
}

/** 토큰이 없으면 처음 쓰는 사람이라 참여한 회식도 없다. 서버를 부르지 않는다 */
async function loadMyMeetings() {
  if (!getToken()) return [];
  return (await getMyRooms()).map(toMeetingSummary);
}

export type MyMeetingsState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; meetings: MeetingSummary[] };

/**
 * 홈 "내 회식" 목록 불러오기.
 * - reload: 당겨서 새로고침·다시 시도. 이미 목록이 있으면 그대로 두고 뒤에서 새로 받는다
 * - removeLocal: 삭제·나가기에 성공한 회식을 서버를 다시 부르지 않고 목록에서 뺀다
 */
export function useMyMeetings() {
  const [state, setState] = useState<MyMeetingsState>({ status: "loading" });
  // 1 늘리면 아래 effect가 다시 돈다
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    loadMyMeetings().then(
      (meetings) => !ignore && setState({ status: "ready", meetings }),
      (error) =>
        !ignore &&
        // 새로고침이 실패해도 보이던 목록은 지우지 않는다
        setState((current) =>
          current.status === "ready" ? current : { status: "error", message: errorMessage(error) },
        ),
    );
    return () => {
      ignore = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setState((current) => (current.status === "error" ? { status: "loading" } : current));
    setAttempt((count) => count + 1);
  }, []);

  const removeLocal = useCallback((id: string) => {
    setState((current) =>
      current.status === "ready"
        ? { status: "ready", meetings: current.meetings.filter((meeting) => meeting.id !== id) }
        : current,
    );
  }, []);

  return { state, reload, removeLocal };
}
