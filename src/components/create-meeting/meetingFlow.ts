import type { MeetingType } from "@/types/meeting";

import type { MeetingDraft } from "./types";

/** 공식 회식과 번개가 다른 부분만 모아둔 표 */
export const copyByType = {
  official: {
    placeDescription: "후보를 올려두면 멤버들이 투표해요. 나중에 올려도 돼요",
    dateDescription: "후보 날짜를 모두 골라주세요. 멤버들이 되는 날을 투표해요",
    submitLabel: "회식 만들기",
    defaultStart: 18 * 60, // 오후 6:00
  },
  flash: {
    placeDescription: "후보를 올려두면 같이 투표해요. 참여자도 나중에 더 올릴 수 있어요",
    dateDescription:
      "오늘이 골라져 있어요. 다른 날도 더 고를 수 있고, 참여자도 나중에 올릴 수 있어요",
    submitLabel: "번개 만들기",
    defaultStart: 18 * 60, // 오후 6:00
  },
} satisfies Record<MeetingType, unknown>;

export const initialDraft: MeetingDraft = {
  type: "official",
  name: "",
  address: null,
  places: [],
  dates: [],
  startMinutes: copyByType.official.defaultStart,
  duration: "2.5h",
  budget: null,
};

/** 0 종류 → 1 이름 → 2 회사 주소 → 3 장소 후보 → 4 날짜 후보 → 5 시간 */
export const LAST_STEP = 5;

/**
 * 앞 단계를 다 채워야 들어갈 수 있는 가장 먼 단계.
 * 예) 이름이 비어 있는데 주소에 ?step=4 로 들어오면 이름 단계(1)로 돌려보낸다
 */
export function furthestAllowedStep(pickedType: MeetingType | null, draft: MeetingDraft) {
  if (!pickedType) return 0;
  if (!draft.name.trim()) return 1;
  if (!draft.address) return 2;
  return LAST_STEP; // 장소·날짜는 건너뛸 수 있다
}
