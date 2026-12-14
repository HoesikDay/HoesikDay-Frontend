import type { Place } from "@/components/create-meeting/types";
import { toVenueCandidateRequest } from "@/components/create-meeting/roomRequest";
import {
  addVenueCandidate,
  cancelVenueVote,
  deleteVenueCandidate,
  getAreas,
  getVenueCandidates,
  getVenueTravelTimes,
  voteVenueCandidate,
  type VenueCandidatesResponse,
} from "@/lib/roomApi";

import { withAreas, withTravelTimes, withVenueCandidates } from "./roomMapper";
import { currentRoom, saveRoom } from "./roomStore";
import type { Room } from "./types";

/**
 * 장소 탭에서 바꾸는 것들. 서버가 바뀐 장소 후보 목록 전체를 돌려주니 그대로 방에 넣는다.
 * 실패하면 에러를 던지고 화면 값은 그대로 둔다 (부르는 쪽에서 토스트)
 */

function apply(room: Room, response: VenueCandidatesResponse) {
  // 기다리는 동안 방이 바뀌었을 수 있으니 지금 방에 넣는다
  saveRoom(withVenueCandidates(currentRoom(room.id) ?? room, response));
}

/**
 * 이동 시간·내 막차·택시비를 다시 받는다. 후보가 늘었거나 참석자·집이 바뀌면 달라진다.
 * 못 받아도 에러를 던지지 않는다 (시간 칸만 비어 있고, 다음에 들어올 때 맞춰진다)
 */
export async function refreshTravelTimes(roomId: string) {
  try {
    const { candidates } = await getVenueTravelTimes(Number(roomId));
    const room = currentRoom(roomId);
    if (room) saveRoom(withTravelTimes(room, candidates));
  } catch {
    // 무시
  }
}

/**
 * 추천 동네를 다시 받는다. 참석자·집·회사가 바뀌면 달라진다.
 * 못 받아도 에러를 던지지 않는다 (지금 보이는 추천을 그대로 둔다)
 */
export async function refreshAreas(roomId: string) {
  try {
    const response = await getAreas(Number(roomId));
    const room = currentRoom(roomId);
    if (room) saveRoom(withAreas(room, response));
  } catch {
    // 무시
  }
}

/** 장소 후보·이동 시간을 다시 받는다 (참석을 바꾸면 표 수·투표 가능 여부가 바뀐다). 실패해도 에러를 던지지 않는다 */
export async function refreshPlaces(roomId: string) {
  try {
    const response = await getVenueCandidates(Number(roomId));
    const room = currentRoom(roomId);
    if (room) saveRoom(withVenueCandidates(room, response));
  } catch {
    // 무시
  }
  await refreshTravelTimes(roomId);
}

/** 장소 후보 추가 (검색한 가게 또는 직접 입력). 올린 뒤 새 후보의 이동 시간을 받는다 */
export async function addPlace(room: Room, place: Place) {
  const request = toVenueCandidateRequest(place);
  if (!request) throw new Error("가게나 역을 다시 골라 주세요");
  apply(room, await addVenueCandidate(Number(room.id), request));
  await refreshTravelTimes(room.id);
}

export async function deletePlace(room: Room, placeId: string) {
  apply(room, await deleteVenueCandidate(Number(room.id), Number(placeId)));
}

/** 👍 투표. 이미 투표했으면 취소한다 */
export async function votePlace(room: Room, placeId: string) {
  const candidate = room.places.find((item) => item.id === placeId);
  const roomId = Number(room.id);
  apply(
    room,
    candidate?.votedByMe
      ? await cancelVenueVote(roomId, Number(placeId))
      : await voteVenueCandidate(roomId, Number(placeId)),
  );
}
