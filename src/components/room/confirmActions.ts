import { cancelConfirmation, confirmRoom, type RoomDetail } from "@/lib/roomApi";

import { refreshDates } from "./dateActions";
import { refreshPlaces } from "./placeActions";
import { applyDetail } from "./roomMapper";
import { currentRoom, saveRoom } from "./roomStore";
import type { Room } from "./types";

/**
 * 확정 탭에서 바꾸는 것들 (방장만). 서버가 바뀐 회식 상세를 돌려주니 그대로 방에 넣는다.
 * 실패하면 에러를 던지고 화면 값은 그대로 둔다 (부르는 쪽에서 토스트)
 */

/**
 * 확정·취소하면 날짜·장소 탭의 버튼(추가·삭제·투표 가능 여부)도 바뀐다.
 * 상세를 먼저 넣고, 날짜·장소 후보를 다시 받는다 (실패해도 에러를 던지지 않는다)
 */
async function apply(room: Room, detail: RoomDetail) {
  // 기다리는 동안 방이 바뀌었을 수 있으니 지금 방에 넣는다
  saveRoom(applyDetail(currentRoom(room.id) ?? room, detail));
  await Promise.all([refreshDates(room.id), refreshPlaces(room.id)]);
}

/** 날짜 후보 하나와 장소 후보 하나로 확정한다. 멤버에게 알림이 간다 */
export async function confirm(room: Room, dateId: string, placeId: string) {
  await apply(room, await confirmRoom(Number(room.id), Number(dateId), Number(placeId)));
}

/** 확정 취소. 투표·후보 변경이 다시 열리고, 그동안의 투표는 남는다 */
export async function cancelConfirm(room: Room) {
  await apply(room, await cancelConfirmation(Number(room.id)));
}
