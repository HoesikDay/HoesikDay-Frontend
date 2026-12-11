import { formatDislikes } from "@/components/profile/format";
import type { Duration } from "@/components/create-meeting/types";
import { toDiet } from "@/lib/profileMapper";
import type { InvitePreview, RoomDetail, RoomMemberResponse } from "@/lib/roomApi";
import type { HomeLocation, Profile } from "@/types/profile";

import type { AvatarColor, Room, RoomMember } from "./types";

/** 회식 상세 응답(서버)을 회식방 화면이 쓰는 모양(Room)으로 바꾼다 */

/** 서버 소요 시간 코드 → 화면 값 */
export const durations: Record<InvitePreview["duration"], Duration> = {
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

/** 멤버 동그라미 색은 서버에 없어서 순서대로 돌려 쓴다 (방장이 보라) */
const avatarColors: AvatarColor[] = ["primary", "pink", "blue", "green"];

function toMember(member: RoomMemberResponse, index: number): RoomMember {
  const dislike = formatDislikes(toDiet(member.dietTags, member.dietNote));
  return {
    id: String(member.memberId),
    name: member.name,
    color: avatarColors[index % avatarColors.length],
    required: member.required,
    attending: member.attending,
    drinks: member.drinks,
    dislike: dislike === "없어요" ? "" : dislike,
  };
}

/** 회식 상세의 "내 정보"에 있는 집. 주소 키는 응답에 없어서 빈 문자열이다 */
function toHome(me: RoomDetail["me"]): HomeLocation | null {
  if (me.homeType === "STA") {
    return me.homeStation ? { type: "station", station: me.homeStation } : null;
  }
  if (!me.homeRoadAddress) return null;
  return {
    type: "address",
    address: { roadAddress: me.homeRoadAddress, addressKey: "", dong: null, buildingName: null },
    nearestStation: null,
  };
}

function toMyProfile(detail: RoomDetail): Profile {
  const myMember = detail.members.find((member) => member.me);
  return {
    name: myMember?.name ?? "나",
    home: toHome(detail.me),
    ...toDiet(detail.me.dietTags, detail.me.dietNote),
    // 술은 이 회식에서의 값
    drinks: detail.me.drinks,
  };
}

export function toRoom(detail: RoomDetail): Room {
  const host = detail.members.find((member) => member.host);
  const confirmed =
    detail.confirmedDateOptionId !== null && detail.confirmedVenueCandidateId !== null
      ? {
          dateId: String(detail.confirmedDateOptionId),
          placeId: String(detail.confirmedVenueCandidateId),
        }
      : null;

  return {
    id: String(detail.roomId),
    name: detail.title,
    type: detail.type === "OFFICIAL" ? "official" : "flash",
    code: detail.code,
    myId: String(detail.me.memberId),
    hostId: host ? String(host.memberId) : "",
    office: {
      roadAddress: detail.me.officeRoadAddress,
      addressKey: detail.me.officeAddressKey ?? "",
      dong: detail.me.officeArea,
      buildingName: null,
    },
    myProfile: toMyProfile(detail),
    startMinutes: toMinutes(detail.startTime),
    duration: durations[detail.duration],
    budget: detail.budgetPerPerson,
    anonymous: detail.anonymous,
    // TODO: 가는 길·막차는 카카오맵 연동 뒤에 (지금은 임시 값)
    lastTrain: "00:10",
    members: detail.members.map(toMember),
    // 날짜·장소 후보와 추천 동네는 각 탭 연동 이슈에서 채운다
    dates: [],
    places: [],
    areas: [],
    confirmed,
    confirmedInfo:
      detail.confirmedDate && detail.confirmedPlaceName
        ? { date: detail.confirmedDate, placeName: detail.confirmedPlaceName }
        : null,
  };
}
