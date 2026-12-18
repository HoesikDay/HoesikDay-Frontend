import { formatDislikes } from "@/components/profile/format";
import type { Duration } from "@/components/create-meeting/types";
import { toDiet } from "@/lib/profileMapper";
import { categoryLabels } from "@/lib/restaurantApi";
import type {
  AreasResponse,
  DateAnswer,
  DateOptionResponse,
  DateOptionsResponse,
  InvitePreview,
  VenueCandidateResponse,
  VenueCandidatesResponse,
  VenueTravelTimeResponse,
  VenueTravelTimesResponse,
  RoomDetail,
  RoomMemberResponse,
  VoterResponse,
} from "@/lib/roomApi";
import { stationLabel } from "@/types/location";
import type { HomeLocation, Profile } from "@/types/profile";

import type {
  AvatarColor,
  DateCandidate,
  PlaceCandidate,
  Room,
  RoomMember,
  Vote,
  Voter,
} from "./types";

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
    members: detail.members.map(toMember),
    // 날짜 후보는 withDateOptions, 장소 후보는 withVenueCandidates, 추천 동네는 withAreas로 따로 채운다
    dates: [],
    dateRules: { canManage: false, canVote: false, voterCount: 0 },
    places: [],
    placeRules: { canAdd: false, canVote: false },
    areas: null,
    // 이동 시간은 회식방을 띄운 뒤 따로 받는다 (withTravelTimes)
    travel: "loading",
    done: detail.progress === "DONE",
    confirmed,
    confirmedInfo:
      detail.confirmedDate && detail.confirmedPlaceName
        ? { date: detail.confirmedDate, placeName: detail.confirmedPlaceName }
        : null,
  };
}

/**
 * 회식 상세를 다시 받았을 때: 회식 정보·멤버만 바꾸고, 따로 받는 목록(날짜·장소 후보, 추천 동네)은 그대로 둔다
 */
export function applyDetail(room: Room, detail: RoomDetail): Room {
  const next = toRoom(detail);
  return {
    ...next,
    dates: room.dates,
    dateRules: room.dateRules,
    places: room.places,
    placeRules: room.placeRules,
    areas: room.areas,
    travel: room.travel,
  };
}

/* ── 날짜 후보 ── */

const votes: Record<DateAnswer, Vote> = { YES: "yes", MAYBE: "maybe", NO: "no" };
export const dateAnswers: Record<Vote, DateAnswer> = { yes: "YES", maybe: "MAYBE", no: "NO" };

export function toVoter(voter: VoterResponse): Voter {
  return { id: String(voter.memberId), name: voter.name, required: voter.required, me: voter.me };
}

function toDateCandidate(option: DateOptionResponse): DateCandidate {
  return {
    id: String(option.dateOptionId),
    date: option.date,
    confirmed: option.confirmed,
    yesCount: option.yesCount,
    maybeCount: option.maybeCount,
    noCount: option.noCount,
    noResponseCount: option.noResponseCount,
    yes: option.yesMembers.map(toVoter),
    maybe: option.maybeMembers.map(toVoter),
    no: option.noMembers.map(toVoter),
    requiredUnavailable: option.requiredMemberUnavailable,
    myVote: option.myAnswer ? votes[option.myAnswer] : null,
  };
}

/** 날짜 후보 목록(조회·추가·삭제·투표 응답)을 방에 넣는다. 화면에는 날짜 빠른 순으로 보여 준다 */
export function withDateOptions(room: Room, response: DateOptionsResponse): Room {
  return {
    ...room,
    anonymous: response.anonymous,
    dates: response.options.map(toDateCandidate).sort((a, b) => a.date.localeCompare(b.date)),
    dateRules: {
      canManage: response.canManageOptions,
      canVote: response.canVote,
      voterCount: response.voterCount,
    },
  };
}

/* ── 장소 후보 ── */

/** 이동 시간을 아직 못 받았거나 못 받는 후보 */
const unknownTravel = {
  fromOffice: null,
  myHome: null,
  avgHome: null,
  maxHome: null,
  lastTrain: null,
  taxi: null,
} satisfies Partial<PlaceCandidate>;

function toTravel(travel: VenueTravelTimeResponse) {
  return {
    fromOffice: travel.fromOfficeMinutes,
    myHome: travel.myCommuteMinutes,
    avgHome: travel.averageCommuteMinutes,
    maxHome: travel.longestCommuteMinutes,
    lastTrain: travel.myLastTrain,
    taxi: travel.myTaxiFare,
  };
}

function toPlaceCandidate(
  candidate: VenueCandidateResponse,
  before: PlaceCandidate | undefined,
): PlaceCandidate {
  const travel = before
    ? {
        fromOffice: before.fromOffice,
        myHome: before.myHome,
        avgHome: before.avgHome,
        maxHome: before.maxHome,
        lastTrain: before.lastTrain,
        taxi: before.taxi,
      }
    : unknownTravel;
  return {
    id: String(candidate.candidateId),
    place: {
      id: String(candidate.candidateId),
      name: candidate.name,
      category: categoryLabels[candidate.category],
      station: candidate.station ? stationLabel(candidate.station) : null,
      restaurantId: candidate.restaurantId ?? undefined,
      address: candidate.roadAddress ?? undefined,
      stationId: candidate.station?.stationId,
      mapUrl: candidate.mapUrl ?? undefined,
    },
    price: candidate.pricePerPerson,
    // 이동 시간은 따로 받는다 (withTravelTimes). 그 전에는 예전 값을 그대로 둔다
    ...travel,
    voteCount: candidate.voteCount,
    voters: candidate.voters.map(toVoter),
    votedByMe: candidate.votedByMe,
    canDelete: candidate.canDelete,
    confirmed: candidate.confirmed,
    addedBy: toVoter(candidate.addedBy),
  };
}

/** 장소 후보 목록(조회·추가·삭제·투표 응답)을 방에 넣는다. 순서는 서버 순서(표 많은 순 → 먼저 올린 순) */
export function withVenueCandidates(room: Room, response: VenueCandidatesResponse): Room {
  const before = new Map(room.places.map((place) => [place.id, place]));
  return {
    ...room,
    places: response.candidates.map((candidate) =>
      toPlaceCandidate(candidate, before.get(String(candidate.candidateId))),
    ),
    placeRules: { canAdd: response.canAdd, canVote: response.canVote },
  };
}

/** 후보별 이동 시간·내 막차·택시비를 방의 장소 후보에 합친다 */
export function withTravelTimes(room: Room, response: VenueTravelTimesResponse): Room {
  const byId = new Map(response.candidates.map((travel) => [String(travel.candidateId), travel]));
  return {
    ...room,
    travel: response.source === "KAKAO" ? "kakao" : "estimate",
    places: room.places.map((place) => {
      const travel = byId.get(place.id);
      return { ...place, ...(travel ? toTravel(travel) : unknownTravel) };
    }),
  };
}

/* ── 추천 동네 ── */

/** 추천 동네 응답을 방에 넣는다. 순서는 서버 순서 (귀가 평균 짧은 순) */
export function withAreas(room: Room, response: AreasResponse): Room {
  return {
    ...room,
    areas: {
      commuteMemberCount: response.commuteMemberCount,
      list: response.areas.map((area) => ({
        stationId: area.stationId,
        name: area.name,
        fromOffice: area.fromOfficeMinutes,
        avgHome: area.averageCommuteMinutes,
      })),
    },
  };
}
