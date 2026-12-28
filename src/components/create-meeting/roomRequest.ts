import { categoryLabels, type RestaurantCategory } from "@/lib/restaurantApi";
import type { CreateRoomRequest } from "@/lib/roomApi";
import type { VenueCandidateRequest } from "@/lib/venueApi";

import { format24h } from "./format";
import type { CompanyAddress, Duration, MeetingDraft, Place, PlaceCategory } from "./types";

/** 회사 주소까지 채워서 서버로 보낼 수 있는 회식 */
export type ReadyDraft = MeetingDraft & { address: CompanyAddress };

export const durationCodes: Record<Duration, CreateRoomRequest["duration"]> = {
  "2h": "TWO_HOURS",
  "2.5h": "TWO_HALF_HOURS",
  "3h": "THREE_HOURS",
  second: "SECOND_ROUND",
};

/** 화면 이름 → 음식 종류 코드. 예) 고기/구이 → MEAT */
export const toCategoryCode = (label: PlaceCategory) =>
  (Object.keys(categoryLabels) as RestaurantCategory[]).find(
    (code) => categoryLabels[code] === label,
  )!;

/** 입력한 회식 → 회식 만들기 요청 */
export function toCreateRoomRequest(draft: ReadyDraft): CreateRoomRequest {
  return {
    type: draft.type === "official" ? "OFFICIAL" : "FLASH",
    title: draft.name.trim(),
    officeRoadAddress: draft.address.roadAddress,
    officeAddressKey: draft.address.addressKey,
    startTime: format24h(draft.startMinutes),
    duration: durationCodes[draft.duration],
    // 0원은 안 적은 것과 같다 (서버는 0보다 큰 금액만 받는다)
    budgetPerPerson: draft.type === "official" ? draft.budget || null : null,
  };
}

/** 고른 장소 → 장소 후보 요청. 서버에 보낼 ID가 없으면 null */
export function toVenueCandidateRequest(place: Place): VenueCandidateRequest | null {
  if (place.restaurantId !== undefined) return { restaurantId: place.restaurantId };
  if (place.stationId === undefined) return null;
  return {
    name: place.name,
    stationId: place.stationId,
    category: toCategoryCode(place.category),
    mapUrl: place.mapUrl,
  };
}
