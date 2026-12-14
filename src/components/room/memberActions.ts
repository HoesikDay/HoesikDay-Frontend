import { saveProfile } from "@/components/profile/profileStorage";
import { toMyInfoChanges, toProfile } from "@/lib/profileMapper";
import {
  getDateOptions,
  getRoomDetail,
  setMemberRequired,
  updateMyRoomMember,
  type UpdateMyRoomMemberRequest,
} from "@/lib/roomApi";
import { updateMyInfo } from "@/lib/userApi";
import type { Profile } from "@/types/profile";

import { refreshAreas, refreshPlaces, refreshTravelTimes } from "./placeActions";
import { applyDetail, withDateOptions } from "./roomMapper";
import { currentRoom, saveRoom } from "./roomStore";
import type { Room } from "./types";

/**
 * 멤버 탭에서 바꾸는 것들. 서버에 저장한 뒤 화면(roomStore)에 반영한다.
 * 실패하면 에러를 던지고 화면 값은 그대로 둔다 (부르는 쪽에서 토스트)
 */

/** 필수 지정/해제 (방장, 공식 회식만) */
export async function toggleRequired(room: Room, memberId: string) {
  const member = room.members.find((item) => item.id === memberId);
  if (!member) return;
  const roomId = Number(room.id);
  const detail = await setMemberRequired(roomId, Number(memberId), !member.required);
  saveRoom(applyDetail(room, detail));
  // 필수 멤버가 바뀌면 날짜 후보의 "필수 멤버가 안 돼요" 표시도 바뀐다
  await refreshDates(roomId);
}

/** 이 회식의 참석·술 여부 (이 회식에만 저장) */
export async function updateMyRoomInfo(room: Room, body: UpdateMyRoomMemberRequest) {
  const roomId = Number(room.id);
  const detail = await updateMyRoomMember(roomId, body);
  saveRoom(applyDetail(room, detail));
  // 참석을 바꾸면 투표 인원·내가 투표할 수 있는지·표 수·귀가 평균이 바뀐다
  if (body.attending !== undefined) {
    await Promise.all([refreshDates(roomId), refreshPlaces(room.id), refreshAreas(room.id)]);
  } else if (body.officeAddressKey !== undefined) {
    // 회사를 바꾸면 "회사에서" 시간과 추천 동네가 바뀐다
    await Promise.all([refreshTravelTimes(room.id), refreshAreas(room.id)]);
  }
}

/**
 * 날짜 후보를 다시 받아 방에 넣는다. 방금 저장한 값은 이미 반영돼 있으니,
 * 여기서 실패해도 에러를 던지지 않는다 (다음에 들어올 때 맞춰진다)
 */
async function refreshDates(roomId: number) {
  try {
    const dates = await getDateOptions(roomId);
    const current = currentRoom(String(roomId));
    if (current) saveRoom(withDateOptions(current, dates));
  } catch {
    // 무시
  }
}

/**
 * 집·못 먹는 음식 (모든 회식이 같이 쓰는 내 정보, PATCH /api/users/me).
 * 저장한 뒤 회식 상세를 다시 받아 멤버 목록의 못 먹는 음식도 맞춘다
 */
export async function updateMyHomeOrDiet(
  room: Room,
  patch: Partial<Pick<Profile, "home" | "dislikes" | "customDislike">>,
) {
  const before = room.myProfile;
  const changes = toMyInfoChanges(before, { ...before, ...patch });
  if (Object.keys(changes).length === 0) return;

  const saved = toProfile(await updateMyInfo(changes));
  // 다음 회식 참여 화면에서 미리 채울 수 있게 이 기기에 둔 사본도 맞춰 둔다
  saveProfile(saved);

  // 회식 상세의 집에는 주소 키가 없어서, 방금 받은 내 정보 값으로 덮는다 (술은 이 회식 값 그대로)
  const withSaved = (next: Room): Room => ({
    ...next,
    myProfile: { ...saved, drinks: next.myProfile.drinks },
  });
  try {
    saveRoom(withSaved(applyDetail(room, await getRoomDetail(Number(room.id)))));
  } catch {
    // 저장은 됐으니 다시 받기에 실패해도 내 정보만 바꿔 둔다 (멤버 목록은 다음에 들어올 때 맞춰진다)
    saveRoom(withSaved(room));
  }
  // 집을 바꾸면 내 귀가·막차·택시비·귀가 평균·추천 동네가 바뀐다
  if (patch.home !== undefined) {
    await Promise.all([refreshTravelTimes(room.id), refreshAreas(room.id)]);
  }
}
