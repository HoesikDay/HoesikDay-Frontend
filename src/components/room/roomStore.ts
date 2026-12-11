import type { ReadyDraft } from "@/components/create-meeting/roomRequest";
import { loadSession, saveSession } from "@/lib/sessionStore";

import { mockRooms } from "./mockRooms";
import type { Room } from "./types";

/**
 * 회식방 데이터를 API 대신 sessionStorage에 잠깐 보관한다 (탭을 닫으면 사라짐).
 * - 회식 만들기로 만든 방
 * - 투표·후보 추가·확정처럼 방 안에서 바꾼 내용 (새로고침해도 남게)
 * TODO: 회식 조회·투표·확정 API가 생기면 이 파일 대신 API를 부른다
 */
const roomKey = (id: string) => `hoesikday:room:v2:${id}`;
const DELETED_KEY = "hoesikday:deleted-rooms:v1";

function loadDeletedIds() {
  return loadSession<string[]>(DELETED_KEY) ?? [];
}

/** 회식방 찾기: 만들었거나 바꾼 방 → 확인용 목업 순서. 없거나 삭제했으면 null (없는 회식) */
export function findRoom(id: string): Room | null {
  if (loadDeletedIds().includes(id)) return null;
  return loadSession<Room>(roomKey(id)) ?? mockRooms.find((room) => room.id === id) ?? null;
}

/* ── 화면이 방 데이터를 구독하는 부분 ──
 * 회식방 화면은 다른 화면(회식 설정 등)에 갔다 와도 처음부터 다시 그려지지 않는다 (Next.js가 숨겨 뒀다 다시 보여줌).
 * 그래서 화면이 방을 직접 들고 있지 않고 여기를 구독한다. 저장하면 구독 중인 화면이 새 값으로 다시 그려진다.
 * 같은 방은 같은 객체를 돌려줘야 React가 "안 바뀌었다"고 알 수 있어서, 읽은 방을 메모리에 담아 둔다 */
const cache = new Map<string, Room | null>();
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function subscribeRooms(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** 지금 방 데이터 (useSyncExternalStore용). 처음 한 번만 저장소에서 읽는다 */
export function getRoomSnapshot(id: string): Room | null {
  if (!cache.has(id)) cache.set(id, findRoom(id));
  return cache.get(id) ?? null;
}

/** 방에서 바꾼 내용 저장 */
export function saveRoom(room: Room) {
  saveSession(roomKey(room.id), room);
  cache.set(room.id, room);
  notify();
}

/** 이 탭에 저장한 회식을 지운다 (방장 삭제). 이후 이 방은 "없는 회식"으로 보인다. 서버 삭제는 requestDeleteRoom */
export function deleteRoom(id: string) {
  saveSession(DELETED_KEY, [...loadDeletedIds(), id]);
  cache.set(id, null);
  notify();
}

/**
 * 회식방 나가기 (참석자). 이후 이 방은 "없는 회식"으로 보이고, 초대 링크로 다시 참여할 수 있다
 */
export function leaveRoom(id: string) {
  const room = findRoom(id);
  if (room) saveRoom({ ...room, joined: false });
}

/**
 * 초대 링크로 참여한 방을 이 탭에 저장한다 (지운 적이 있어도 다시 열린다).
 * TODO: 회식 상세 API를 연동하면 지운다
 */
export function saveJoinedRoom(room: Room) {
  saveSession(
    DELETED_KEY,
    loadDeletedIds().filter((deletedId) => deletedId !== room.id),
  );
  saveRoom(room);
}

/**
 * 회식 만들기를 마치면 만든 방을 이 탭에 저장한다. 멤버는 방장인 나 혼자.
 * 같은 id의 목업 방이 있거나 지운 적이 있어도 방금 만든 방이 열린다
 * TODO: 회식 상세 API를 연동하면 지운다
 */
export function saveCreatedRoom(id: string, code: string, draft: ReadyDraft) {
  const room: Room = {
    id,
    code,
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
      { name: "교대", fromOffice: 16, avgHome: 58 },
      { name: "삼성", fromOffice: 14, avgHome: 60 },
    ],
    confirmed: null,
  };
  saveSession(
    DELETED_KEY,
    loadDeletedIds().filter((deletedId) => deletedId !== id),
  );
  saveRoom(room);
}

/**
 * 서버에도 있는 회식인지. 회식방은 아직 임시 데이터(mockRooms)를 섞어 쓰는데,
 * 임시 회식의 번호가 서버의 다른 회식 번호와 겹칠 수 있어서 초대 코드가 있는 회식만 서버를 부른다.
 * TODO: 회식 상세 API를 연동하면 지운다
 */
export const isServerRoom = (room: { code?: string }) => Boolean(room.code);
