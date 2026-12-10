import { mockOfficeAddress } from "@/lib/mockLocations";

import type { AreaRecommendation, PlaceCandidate, Room, RoomMember } from "./types";

// TODO: 회식 조회 API가 생기면 이 목업 대신 API로 불러온다

/**
 * 확인용 회식방 (홈 목록의 id와 같다).
 * | id | 종류 | 내 역할 | 상태 |
 * | 1  | 공식 | 방장   | 확정 전 (Figma 06) |
 * | 2  | 번개 | 참석자 | 확정, 아직 참여 전 → 초대 링크 화면 (05-01, 07N) |
 * | 3  | 번개 | 방장   | 확정 전 (06B) |
 * | 4  | 공식 | 방장   | 확정 (06-09) |
 * | 5  | 번개 | 참석자 | 확정 |
 * | 6  | 공식 | 참석자 | 확정 전 (07) — 홈 목록에는 없음, 주소로 확인 |
 */

const officialMembers: RoomMember[] = [
  {
    id: "me",
    name: "나",
    color: "primary",
    required: false,
    attending: true,
    drinks: true,
    dislike: "",
  },
  {
    id: "kim",
    name: "김팀장",
    color: "pink",
    required: true,
    attending: true,
    drinks: true,
    dislike: "",
  },
  {
    id: "lee",
    name: "이과장",
    color: "blue",
    required: false,
    attending: true,
    drinks: false,
    dislike: "갑각류 알레르기",
  },
  {
    id: "park",
    name: "박대리",
    color: "green",
    required: false,
    attending: true,
    drinks: true,
    dislike: "",
  },
  {
    id: "choi",
    name: "최사원",
    color: "pink",
    required: false,
    attending: true,
    drinks: true,
    dislike: "",
  },
  {
    id: "jung",
    name: "정사원",
    color: "blue",
    required: false,
    attending: true,
    drinks: false,
    dislike: "오이 X",
  },
];

const officialAreas: AreaRecommendation[] = [
  { name: "강남", fromOffice: 12, avgHome: 54 },
  { name: "역삼", fromOffice: 11, avgHome: 55 },
  { name: "선릉", fromOffice: 9, avgHome: 57 },
  { name: "교대", fromOffice: 16, avgHome: 58 },
  { name: "삼성", fromOffice: 14, avgHome: 60 },
];

const officialPlaces = (): PlaceCandidate[] => [
  {
    id: "pc1",
    place: { id: "p1", name: "역삼 숯불갈비 본가", category: "고기/구이", station: "역삼역" },
    price: 45000,
    fromOffice: 11,
    myHome: 25,
    avgHome: 55,
    maxHome: 92,
    taxi: 9800,
    voters: ["me", "kim", "lee", "choi", "jung"],
    addedBy: "me",
  },
  {
    id: "pc2",
    place: { id: "p6", name: "강남 이자카야 하루", category: "일식/이자카야", station: "강남역" },
    price: 42000,
    fromOffice: 12,
    myHome: 23,
    avgHome: 54,
    maxHome: 90,
    taxi: 9000,
    voters: ["me", "park", "jung"],
    addedBy: "me",
  },
  {
    id: "pc3",
    place: { id: "p7", name: "을지로 노포 중식당", category: "중식", station: "을지로3가역" },
    price: 38000,
    fromOffice: 35,
    myHome: 45,
    avgHome: 58,
    maxHome: 86,
    taxi: 15200,
    voters: ["lee"],
    addedBy: "me",
  },
];

/** 공식 회식 (12월 팀 송년회). 방장 / 참석자 / 확정 여부만 바꿔서 여러 방을 만든다 */
function officialRoom(id: string, overrides: Partial<Room>): Room {
  return {
    id,
    name: "12월 팀 송년회",
    type: "official",
    myId: "me",
    hostId: "me",
    joined: true,
    office: mockOfficeAddress,
    startMinutes: 19 * 60,
    duration: "2.5h",
    budget: 50000,
    lastTrain: "00:10",
    members: officialMembers,
    dates: [
      {
        id: "d1",
        date: "2026-11-27",
        votes: { me: "yes", lee: "yes", park: "yes", choi: "yes", jung: "yes", kim: "no" },
        addedBy: "me",
      },
      {
        id: "d2",
        date: "2026-12-03",
        votes: { me: "yes", kim: "yes", park: "yes", choi: "yes", lee: "maybe", jung: "no" },
        addedBy: "me",
      },
      {
        id: "d3",
        date: "2026-12-09",
        votes: { kim: "yes", lee: "yes", jung: "yes", me: "maybe", choi: "maybe", park: "no" },
        addedBy: "me",
      },
      {
        id: "d4",
        date: "2026-12-10",
        votes: { me: "yes", kim: "yes", lee: "yes", park: "yes", jung: "yes", choi: "no" },
        addedBy: "me",
      },
    ],
    places: officialPlaces(),
    areas: officialAreas,
    confirmed: null,
    ...overrides,
  };
}

const flashMembers: RoomMember[] = [
  {
    id: "park",
    name: "박대리",
    color: "green",
    required: false,
    attending: true,
    drinks: true,
    dislike: "",
  },
  {
    id: "me",
    name: "나",
    color: "primary",
    required: false,
    attending: true,
    drinks: true,
    dislike: "",
  },
  {
    id: "jung",
    name: "정사원",
    color: "blue",
    required: false,
    attending: true,
    drinks: false,
    dislike: "",
  },
  {
    id: "choi",
    name: "최사원",
    color: "pink",
    required: false,
    attending: true,
    drinks: true,
    dislike: "",
  },
  {
    id: "lee",
    name: "이과장",
    color: "blue",
    required: false,
    attending: false,
    drinks: true,
    dislike: "",
  },
];

/** 번개 (오늘 성수 번개) */
function flashRoom(id: string, overrides: Partial<Room>): Room {
  return {
    id,
    name: "오늘 성수 번개 🍺",
    type: "flash",
    myId: "me",
    hostId: "park",
    joined: true,
    office: mockOfficeAddress,
    startMinutes: 19 * 60 + 30,
    duration: "3h",
    budget: null,
    lastTrain: "00:10",
    members: flashMembers,
    dates: [
      {
        id: "fd1",
        date: "2026-11-26",
        votes: { park: "yes", me: "yes", jung: "yes", choi: "yes", lee: "no" },
        addedBy: "park",
      },
      { id: "fd2", date: "2026-12-04", votes: {}, addedBy: "me" },
    ],
    places: [
      {
        id: "fpc1",
        place: { id: "p3", name: "성수 수제맥주 펍", category: "호프/펍", station: "성수역" },
        price: 30000,
        fromOffice: 28,
        myHome: 37,
        avgHome: 53,
        maxHome: 98,
        taxi: 18100,
        voters: ["park", "me", "choi"],
        addedBy: "park",
      },
      {
        id: "fpc2",
        place: { id: "p8", name: "건대 양꼬치", category: "중식", station: "건대입구역" },
        price: 25000,
        fromOffice: 28,
        myHome: 56,
        avgHome: 57,
        maxHome: 101,
        taxi: 22600,
        voters: ["me", "jung"],
        addedBy: "me",
      },
    ],
    areas: [
      { name: "강남", fromOffice: 12, avgHome: 49 },
      { name: "역삼", fromOffice: 11, avgHome: 49 },
      { name: "사당", fromOffice: 20, avgHome: 51 },
      { name: "교대", fromOffice: 16, avgHome: 53 },
      { name: "선릉", fromOffice: 9, avgHome: 56 },
    ],
    confirmed: { dateId: "fd1", placeId: "fpc1" },
    ...overrides,
  };
}

export const mockRooms: Room[] = [
  officialRoom("1", {}),
  flashRoom("2", { joined: false }),
  flashRoom("3", {
    name: "을지로 금요 번개",
    hostId: "me",
    confirmed: null,
  }),
  officialRoom("4", {
    name: "11월 팀 회식",
    confirmed: { dateId: "d4", placeId: "pc1" },
  }),
  flashRoom("5", { name: "판교 퇴근 번개", confirmed: { dateId: "fd1", placeId: "fpc1" } }),
  officialRoom("6", { hostId: "kim" }),
  // 막차 확인용 (Figma 09-04, 09-05): 늦게 시작해서 막차가 빠듯하거나 끊기는 번개
  flashRoom("7", { name: "늦은 성수 번개 🍺", startMinutes: 20 * 60 + 55 }),
  flashRoom("8", { name: "심야 성수 번개 🍺", startMinutes: 23 * 60 }),
];
