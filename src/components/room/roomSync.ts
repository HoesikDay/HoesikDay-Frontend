"use client";

import { useEffect } from "react";

import { isRoomNotFound } from "@/lib/api";
import { getRoomDetail } from "@/lib/roomApi";
import { connectRoomEvents, type RoomEventType } from "@/lib/roomEvents";

import { refreshDates } from "./dateActions";
import { refreshAreas, refreshPlaces, refreshTravelTimes } from "./placeActions";
import { applyDetail } from "./roomMapper";
import { currentRoom, fetchRoom, forgetRoom, saveRoom } from "./roomStore";

/**
 * 회식방 실시간 갱신. 회식방을 보는 동안 SSE로 "무엇이 바뀌었는지"를 받아, 그 부분만 서버에서 다시 받는다.
 * 바뀐 방은 roomStore에 넣으니 회식방·설정·가는 길·동네 가게 화면이 모두 같이 바뀐다.
 */

/** 다시 받을 것 */
type Part = "detail" | "dates" | "places" | "travelTimes" | "areas";

/** 이벤트 종류 → 다시 받을 것 (백엔드 가이드 5. 실시간 갱신 표) */
const partsOf: Record<Exclude<RoomEventType, "CONNECTED" | "ROOM_DELETED">, Part[]> = {
  ROOM_UPDATED: ["detail", "travelTimes", "areas"],
  MEMBERS_CHANGED: ["detail", "dates", "places", "travelTimes", "areas"],
  DATE_OPTIONS_CHANGED: ["dates"],
  VENUE_CANDIDATES_CHANGED: ["places", "travelTimes"],
  CONFIRMATION_CHANGED: ["detail", "dates", "places"],
};

/**
 * 이벤트가 연달아 오거나 내가 바꾼 것(내 변경도 이벤트로 온다)과 겹칠 때 한 번만 받도록
 * 잠깐 모았다가 부른다
 */
const BATCH_DELAY = 300;

/** 회식 정보만 다시 받는다. 없는 회식(나갔거나 내보내졌거나 삭제)이면 "없는 회식"으로 */
async function refreshDetail(roomId: string) {
  try {
    const detail = await getRoomDetail(Number(roomId));
    const room = currentRoom(roomId);
    if (room) saveRoom(applyDetail(room, detail));
  } catch (error) {
    if (isRoomNotFound(error)) forgetRoom(roomId);
  }
}

/** 전부 다시 받는다 (다시 연결됐을 때: 끊긴 동안의 이벤트는 다시 오지 않는다) */
async function reloadRoom(roomId: string) {
  try {
    saveRoom(await fetchRoom(Number(roomId)));
    await refreshTravelTimes(roomId);
  } catch (error) {
    if (isRoomNotFound(error)) forgetRoom(roomId);
  }
}

async function refreshParts(roomId: string, parts: Set<Part>) {
  // 회식 정보가 먼저: 상세를 받으면 방을 통째로 새로 만들고 목록만 옮겨 담는다 (applyDetail)
  if (parts.has("detail")) await refreshDetail(roomId);
  if (!currentRoom(roomId)) return;
  await Promise.all([
    parts.has("dates") && refreshDates(roomId),
    // 장소 후보를 다시 받으면 이동 시간도 같이 받는다
    parts.has("places")
      ? refreshPlaces(roomId)
      : parts.has("travelTimes") && refreshTravelTimes(roomId),
    parts.has("areas") && refreshAreas(roomId),
  ]);
}

/** 회식방 하나의 연결. 같은 방을 여러 화면이 보고 있어도 연결은 하나만 둔다 */
interface Connection {
  users: number;
  stop: () => void;
}
const connections = new Map<string, Connection>();

function connect(roomId: string): () => void {
  let opened = false;
  let pending = new Set<Part>();
  let timer: ReturnType<typeof setTimeout> | null = null;

  const flush = () => {
    timer = null;
    const parts = pending;
    pending = new Set();
    refreshParts(roomId, parts);
  };

  const stopEvents = connectRoomEvents(Number(roomId), {
    onOpen() {
      // 처음 연결은 화면에 들어오며 방을 막 받은 참이라 건너뛴다. 다시 연결되면 전부 다시 받는다
      if (opened) reloadRoom(roomId);
      opened = true;
    },
    onEvent(type) {
      if (type === "CONNECTED") return;
      if (type === "ROOM_DELETED") {
        forgetRoom(roomId);
        return;
      }
      partsOf[type]?.forEach((part) => pending.add(part));
      if (!timer) timer = setTimeout(flush, BATCH_DELAY);
    },
    onGone() {
      forgetRoom(roomId);
    },
  });

  return () => {
    stopEvents();
    if (timer) clearTimeout(timer);
  };
}

/** 이 화면이 보이는 동안 회식방 실시간 갱신을 받는다. enabled: 방을 불러왔을 때만 (없는 회식이면 연결하지 않는다) */
export function useRoomEvents(roomId: string, enabled: boolean) {
  useEffect(() => {
    if (!enabled || !Number.isInteger(Number(roomId))) return;
    let connection = connections.get(roomId);
    if (!connection) {
      connection = { users: 0, stop: connect(roomId) };
      connections.set(roomId, connection);
    }
    connection.users += 1;

    return () => {
      const current = connections.get(roomId);
      if (!current) return;
      current.users -= 1;
      if (current.users === 0) {
        current.stop();
        connections.delete(roomId);
      }
    };
  }, [roomId, enabled]);
}
