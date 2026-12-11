import type { Duration } from "@/components/create-meeting/types";
import { formatDislikes } from "@/components/profile/format";
import { loadProfile } from "@/components/profile/profileStorage";
import { findRoom, saveJoinedRoom } from "@/components/room/roomStore";
import type { Room } from "@/components/room/types";
import type { InvitePreview } from "@/lib/roomApi";
import type { HomeAddress } from "@/types/location";
import type { MeetingType } from "@/types/meeting";
import type { Profile } from "@/types/profile";

/**
 * 이미 참여한 회식을 열기 전에 부른다. 회식방 번호(문자)를 돌려준다.
 * 회식방 화면은 아직 서버와 연결하지 않아서, 이 탭에 참여한 방이 없으면 미리보기로 만들어 둔다
 * TODO: 회식 상세 API를 연동하면 지운다 (임시)
 */
export function prepareJoinedRoom(roomId: number, code: string, preview: InvitePreview) {
  const id = String(roomId);
  if (!findRoom(id)?.joined) saveJoinedRoom(roomFromInvite(id, code, preview, loadProfile()));
  return id;
}

/** 서버 소요 시간 코드 → 화면 값 */
const durations: Record<InvitePreview["duration"], Duration> = {
  TWO_HOURS: "2h",
  TWO_HALF_HOURS: "2.5h",
  THREE_HOURS: "3h",
  SECOND_ROUND: "second",
};

/** "19:30" → 1170 (자정부터 몇 분) */
export function toMinutes(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

/** 확정된 회식인지. 후보 목록이 비어 있다고 확정된 건 아니다 */
export const isInviteConfirmed = (preview: InvitePreview) =>
  Boolean(preview.confirmedDate && preview.confirmedPlaceName);

export const meetingTypeOf = (preview: InvitePreview): MeetingType =>
  preview.type === "OFFICIAL" ? "official" : "flash";

/**
 * 초대한 사람(방장)의 회사. 참여할 때 이 회식의 회사 기본값이다.
 * 주소 키가 없는 예전 데이터면 null → 회사를 직접 검색해야 한다.
 * 미리보기에는 동 이름이 없어서 대신 "서울 강남구" 같은 지역을 넣는다
 */
export function inviterOfficeOf(preview: InvitePreview): HomeAddress | null {
  if (!preview.hostOfficeAddressKey) return null;
  return {
    roadAddress: preview.hostOfficeRoadAddress,
    addressKey: preview.hostOfficeAddressKey,
    dong: preview.hostOfficeArea,
    buildingName: null,
  };
}

/**
 * 참여한 회식을 회식방 화면이 열 수 있는 모양으로 만든다.
 * 미리보기에는 멤버·후보가 없어서 방장과 나만 넣는다.
 * TODO: 회식 상세 API(GET /api/rooms/{roomId})를 연동하면 지운다 (임시)
 */
export function roomFromInvite(
  roomId: string,
  code: string,
  preview: InvitePreview,
  me: Profile | null,
): Room {
  const dislike = me ? formatDislikes(me) : "";
  return {
    id: roomId,
    code,
    name: preview.title,
    type: meetingTypeOf(preview),
    myId: "me",
    hostId: "host",
    joined: true,
    office: {
      roadAddress: preview.hostOfficeRoadAddress,
      addressKey: preview.hostOfficeAddressKey ?? "",
      dong: preview.hostOfficeArea,
      buildingName: null,
    },
    startMinutes: toMinutes(preview.startTime),
    duration: durations[preview.duration],
    budget: null,
    lastTrain: "00:10",
    members: [
      {
        id: "host",
        name: preview.hostName,
        color: "primary",
        required: false,
        attending: true,
        drinks: true,
        dislike: "",
      },
      {
        id: "me",
        name: me?.name ?? "나",
        color: "pink",
        required: false,
        attending: true,
        drinks: me?.drinks ?? true,
        dislike: dislike === "없어요" ? "" : dislike,
      },
    ],
    dates: [],
    places: [],
    areas: [],
    confirmed: null,
  };
}
