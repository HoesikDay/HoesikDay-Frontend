import { durationCodes } from "@/components/create-meeting/roomRequest";
import { format24h } from "@/components/create-meeting/format";
import type { Duration } from "@/components/create-meeting/types";
import { updateRoom, type UpdateRoomRequest } from "@/lib/roomApi";
import type { Address } from "@/types/location";

import { refreshDates } from "../dateActions";
import { refreshAreas, refreshTravelTimes } from "../placeActions";
import { applyDetail } from "../roomMapper";
import { currentRoom, saveRoom } from "../roomStore";
import type { Room } from "../types";

/** 회식 설정에서 바꾸는 값 (화면 모양) */
export interface RoomSettingsChange {
  name?: string;
  /** 회식 회사 */
  office?: Address;
  startMinutes?: number;
  duration?: Duration;
  budget?: number | null;
  anonymous?: boolean;
}

/** 화면 값 → PATCH /api/rooms/{roomId} 요청. 바꾼 항목만 보낸다 */
function toRequest(change: RoomSettingsChange): UpdateRoomRequest {
  const body: UpdateRoomRequest = {};
  if (change.name !== undefined) body.title = change.name.trim();
  if (change.office !== undefined) {
    body.officeRoadAddress = change.office.roadAddress;
    body.officeAddressKey = change.office.addressKey;
  }
  if (change.startMinutes !== undefined) body.startTime = format24h(change.startMinutes);
  if (change.duration !== undefined) body.duration = durationCodes[change.duration];
  if (change.budget !== undefined) body.budgetPerPerson = change.budget;
  if (change.anonymous !== undefined) body.anonymous = change.anonymous;
  return body;
}

/**
 * 회식 설정 저장 (방장). 서버가 바뀐 회식 상세를 돌려주니 그대로 방에 넣는다.
 * 회식방 화면도 같은 방을 보고 있어서 바로 바뀐다.
 * 실패하면 에러를 던지고 화면 값은 그대로 둔다 (부르는 쪽에서 토스트)
 */
export async function updateRoomSettings(room: Room, change: RoomSettingsChange) {
  const detail = await updateRoom(Number(room.id), toRequest(change));
  // 기다리는 동안 방이 바뀌었을 수 있으니 지금 방에 넣는다
  saveRoom(applyDetail(currentRoom(room.id) ?? room, detail));
  // 익명을 바꾸면 날짜 투표의 애매해요·안 돼요 이름이 숨거나 보인다
  if (change.anonymous !== undefined) await refreshDates(room.id);
  // 회식 회사를 바꾸면 장소 후보의 "회사에서" 시간과 추천 동네가 바뀐다
  if (change.office !== undefined) {
    await Promise.all([refreshTravelTimes(room.id), refreshAreas(room.id)]);
  }
}
