import { addDateOption, addVenueCandidate, createRoom } from "@/lib/roomApi";

import { toCreateRoomRequest, toVenueCandidateRequest, type ReadyDraft } from "./roomRequest";

/** 하나씩 차례로 올리고, 올라간 것만 돌려준다. 하나가 실패해도 나머지는 계속 올린다 */
async function uploadEach<T>(items: T[], upload: (item: T) => Promise<unknown>) {
  const uploaded: T[] = [];
  for (const item of items) {
    try {
      await upload(item);
      uploaded.push(item);
    } catch {
      // 회식은 이미 만들어졌으니 멈추지 않는다. 못 올린 후보는 회식방에서 다시 올릴 수 있다
    }
  }
  return uploaded;
}

/**
 * 서버에 회식을 만들고 날짜·장소 후보를 올린다. 내 정보(토큰)가 먼저 저장돼 있어야 한다.
 * 회식을 못 만들면 에러를 던지고, 후보를 못 올린 건 에러 없이 allUploaded: false로 알려 준다
 */
export async function createMeeting(draft: ReadyDraft) {
  const { roomId, code } = await createRoom(toCreateRoomRequest(draft));

  const dates = await uploadEach(draft.dates, (date) => addDateOption(roomId, date));
  const places = await uploadEach(draft.places, async (place) => {
    const request = toVenueCandidateRequest(place);
    if (!request) throw new Error("서버에 보낼 가게·역 ID가 없는 장소");
    await addVenueCandidate(roomId, request);
  });

  return {
    roomId: String(roomId),
    /** 초대 코드 (초대 링크 /invite/{code}에 쓴다) */
    code,
    /** 실제로 올라간 후보만 담은 회식 */
    created: { ...draft, dates, places },
    allUploaded: dates.length === draft.dates.length && places.length === draft.places.length,
  };
}
