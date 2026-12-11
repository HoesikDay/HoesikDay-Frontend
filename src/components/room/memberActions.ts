import { saveProfile } from "@/components/profile/profileStorage";
import { toMyInfoChanges, toProfile } from "@/lib/profileMapper";
import {
  getRoomDetail,
  setMemberRequired,
  updateMyRoomMember,
  type UpdateMyRoomMemberRequest,
} from "@/lib/roomApi";
import { updateMyInfo } from "@/lib/userApi";
import type { Profile } from "@/types/profile";

import { toRoom } from "./roomMapper";
import { saveRoom } from "./roomStore";
import type { Room } from "./types";

/**
 * 멤버 탭에서 바꾸는 것들. 서버에 저장한 뒤 화면(roomStore)에 반영한다.
 * 실패하면 에러를 던지고 화면 값은 그대로 둔다 (부르는 쪽에서 토스트)
 */

/** 필수 지정/해제 (방장, 공식 회식만) */
export async function toggleRequired(room: Room, memberId: string) {
  const member = room.members.find((item) => item.id === memberId);
  if (!member) return;
  const detail = await setMemberRequired(Number(room.id), Number(memberId), !member.required);
  saveRoom(toRoom(detail));
}

/** 이 회식의 참석·술 여부 (이 회식에만 저장) */
export async function updateMyRoomInfo(room: Room, body: UpdateMyRoomMemberRequest) {
  const detail = await updateMyRoomMember(Number(room.id), body);
  saveRoom(toRoom(detail));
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
    saveRoom(withSaved(toRoom(await getRoomDetail(Number(room.id)))));
  } catch {
    // 저장은 됐으니 다시 받기에 실패해도 내 정보만 바꿔 둔다 (멤버 목록은 다음에 들어올 때 맞춰진다)
    saveRoom(withSaved(room));
  }
}
