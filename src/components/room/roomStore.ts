"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { errorMessage, isRoomNotFound } from "@/lib/api";
import { getDateOptions } from "@/lib/dateApi";
import { getRoomDetail } from "@/lib/roomApi";
import { getAreas, getVenueCandidates, getVenueTravelTimes } from "@/lib/venueApi";

import {
  toRoom,
  withAreas,
  withDateOptions,
  withTravelTimes,
  withVenueCandidates,
} from "./roomMapper";
import type { Room } from "./types";

/**
 * 회식방 데이터 보관소 (메모리).
 * 서버에서 받은 회식방을 담아 두고, 회식방·회식 설정·가는 길·동네 가게 화면이 같이 구독한다.
 * Next.js는 떠난 화면을 숨겨 뒀다 다시 보여 줘서, 화면마다 방을 따로 들고 있으면 서로 어긋난다.
 * 그래서 방은 여기에만 두고, 바뀌면 구독 중인 화면이 모두 다시 그려진다.
 * - 값이 Room: 불러온 방
 * - 값이 null: 없는 회식 (삭제됐거나 나갔거나 참여하지 않은 회식)
 * - 값이 없음: 아직 안 불러옴
 */
const cache = new Map<string, Room | null>();
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** 지금 보관 중인 방 (없거나 아직 안 불러왔으면 null) */
export const currentRoom = (id: string) => cache.get(id) ?? null;

/** 방에서 바꾼 내용 반영 (구독 중인 화면이 다시 그려진다) */
export function saveRoom(room: Room) {
  cache.set(room.id, room);
  notify();
}

/** 삭제했거나 나간 회식. 이후 이 방은 "없는 회식"으로 보인다 */
export function forgetRoom(id: string) {
  cache.set(id, null);
  notify();
}

/**
 * 회식방 하나를 받는다: 회식 정보·날짜 후보·장소 후보·추천 동네.
 * 추천 동네는 못 받아도 방은 돌려준다 (추천 칸이 숨는다).
 * 이동 시간은 기다리지 않는다: 서버가 카카오를 부르면 몇 초 걸려서, 방을 띄운 뒤 refreshTravelTimes로 받는다.
 * 전에 받아 둔 방이 있으면 그 이동 시간을 새 이동 시간이 올 때까지 그대로 보여 준다
 */
export async function fetchRoom(roomId: number): Promise<Room> {
  const [detail, dates, venues, areas] = await Promise.all([
    getRoomDetail(roomId),
    getDateOptions(roomId),
    getVenueCandidates(roomId),
    getAreas(roomId).catch(() => null),
  ]);
  const before = currentRoom(String(roomId));
  let room = toRoom(detail);
  // 장소 후보를 넣을 때 같은 후보의 예전 이동 시간을 옮겨 담는다 (withVenueCandidates)
  if (before) room = { ...room, places: before.places, travel: before.travel };
  room = withVenueCandidates(withDateOptions(room, dates), venues);
  if (areas) room = withAreas(room, areas);
  return room;
}

/**
 * 이동 시간·내 막차·택시비를 다시 받는다. 후보가 늘었거나 참석자·집·회사가 바뀌면 달라진다.
 * 못 받아도 에러를 던지지 않는다: 받던 중이었으면 "못 받음"으로, 전에 받은 시간이 있으면 그대로 둔다
 */
export async function refreshTravelTimes(roomId: string) {
  try {
    const response = await getVenueTravelTimes(Number(roomId));
    const room = currentRoom(roomId);
    if (room) saveRoom(withTravelTimes(room, response));
  } catch {
    const room = currentRoom(roomId);
    if (room?.travel === "loading") saveRoom({ ...room, travel: "failed" });
  }
}

export type RoomLoadState =
  | { status: "loading" }
  | { status: "notFound" }
  | { status: "error"; message: string }
  | { status: "ready"; room: Room };

/**
 * 회식방 불러오기. 화면에 들어올 때마다 서버에서 새로 받는다.
 * 전에 받아 둔 방이 있으면 기다리지 않고 먼저 보여 주고, 새로 받으면 바꿔 그린다.
 * 돌려주는 retry를 부르면 다시 불러온다
 */
export function useRoom(id: string) {
  const cached = useSyncExternalStore(
    subscribe,
    () => cache.get(id),
    () => undefined,
  );
  // 이번에 들어와서 서버 응답을 받았는지. 받기 전에는 예전에 "없는 회식"이었어도 다시 확인한다 (다시 참여했을 수 있다)
  const [settled, setSettled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    const roomId = Number(id);
    const load = Number.isInteger(roomId) ? fetchRoom(roomId) : Promise.resolve(null);

    load.then(
      (room) => {
        if (ignore) return;
        cache.set(id, room);
        notify();
        setSettled(true);
        // 방을 띄운 뒤 이동 시간을 받는다
        if (room) void refreshTravelTimes(id);
      },
      (loadError) => {
        if (ignore) return;
        if (isRoomNotFound(loadError)) {
          cache.set(id, null);
          notify();
          setSettled(true);
        } else {
          setError(errorMessage(loadError));
        }
      },
    );
    return () => {
      ignore = true;
    };
  }, [id, attempt]);

  const retry = () => {
    setError(null);
    setAttempt((count) => count + 1);
  };

  let state: RoomLoadState;
  if (cached) state = { status: "ready", room: cached };
  else if (cached === null && settled) state = { status: "notFound" };
  else if (error) state = { status: "error", message: error };
  else state = { status: "loading" };

  return [state, retry] as const;
}
