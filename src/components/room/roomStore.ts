import type { MeetingDraft } from "@/components/create-meeting/types";
import { loadSession, saveSession } from "@/lib/sessionStore";

import { mockRooms } from "./mockRooms";
import type { Room } from "./types";

/**
 * 회식방 데이터를 API 대신 sessionStorage에 잠깐 보관한다 (탭을 닫으면 사라짐).
 * - 회식 만들기로 만든 방
 * - 투표·후보 추가·확정처럼 방 안에서 바꾼 내용 (새로고침해도 남게)
 * TODO: 회식 조회·투표·확정 API가 생기면 이 파일 대신 API를 부른다
 */
const roomKey = (id: string) => `hoesikday:room:v1:${id}`;
const CREATED_KEY = "hoesikday:created-rooms:v1";

function loadCreatedRooms() {
  return loadSession<Room[]>(CREATED_KEY) ?? [];
}

/** 회식방 찾기: 방에서 바꾼 내용 → 방금 만든 방 → 확인용 목업 순서. 없으면 null (없는 회식) */
export function findRoom(id: string): Room | null {
  return (
    loadSession<Room>(roomKey(id)) ??
    loadCreatedRooms().find((room) => room.id === id) ??
    mockRooms.find((room) => room.id === id) ??
    null
  );
}

/** 방에서 바꾼 내용 저장 */
export function saveRoom(room: Room) {
  saveSession(roomKey(room.id), room);
}

/** 참여 정보 입력을 마치면 참여한 방으로 표시 */
export function markRoomJoined(id: string) {
  const room = findRoom(id);
  if (room) saveRoom({ ...room, joined: true });
}

/** 회식 만들기를 마치면 방을 만들고 id를 돌려준다. 멤버는 방장인 나 혼자 */
export function saveCreatedRoom(
  draft: MeetingDraft & { address: NonNullable<MeetingDraft["address"]> },
) {
  const id = `local-${Date.now()}`;
  const room: Room = {
    id,
    name: draft.name.trim(),
    type: draft.type,
    myId: "me",
    hostId: "me",
    joined: true,
    office: draft.address,
    startMinutes: draft.startMinutes,
    duration: draft.duration,
    budget: draft.budget,
    lastTrain: "00:10",
    members: [
      {
        id: "me",
        name: "나",
        color: "primary",
        required: false,
        attending: true,
        drinks: true,
        dislike: "",
      },
    ],
    dates: draft.dates.map((date, index) => ({ id: `d${index}`, date, votes: {}, addedBy: "me" })),
    // 이동 시간·택시비는 길찾기 API가 계산할 값이라, 지금은 순서대로 그럴듯한 숫자를 넣는다
    places: draft.places.map((place, index) => ({
      id: `pc${index}`,
      place,
      price: null,
      fromOffice: 10 + index * 7,
      myHome: 25 + index * 6,
      avgHome: 50 + index * 3,
      maxHome: 85 + index * 5,
      taxi: 9000 + index * 2500,
      voters: [],
      addedBy: "me",
    })),
    areas: [
      { name: "강남", fromOffice: 12, avgHome: 54 },
      { name: "역삼", fromOffice: 11, avgHome: 55 },
      { name: "선릉", fromOffice: 9, avgHome: 57 },
    ],
    confirmed: null,
  };
  saveSession(CREATED_KEY, [...loadCreatedRooms(), room]);
  return id;
}
