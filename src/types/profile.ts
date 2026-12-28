import type { HomeAddress, Station } from "./location";

/**
 * 집 위치: 주소로 찾기 또는 가까운 역만.
 * 주소면 고른 직후 불러온 가까운 역(10km 안에 없으면 null)을 같이 들고 있는다
 */
export type HomeLocation =
  | { type: "address"; address: HomeAddress; nearestStation: Station | null }
  | { type: "station"; station: Station };

/** 못 먹는 음식 칩. "없어요"는 다른 칩과 같이 고를 수 없다 */
export const foodTags = [
  "없어요",
  "해산물",
  "갑각류",
  "날것·회",
  "매운 음식",
  "돼지고기",
  "소고기",
  "유제품",
  "비건",
] as const;
export type FoodTag = (typeof foodTags)[number];

/**
 * 내 정보 (서버에 저장해 두고 다음 회식에도 쓴다).
 * 회사는 회식마다 달라서(초대한 사람 회사가 기본) 여기 넣지 않는다
 */
export interface Profile {
  name: string;
  home: HomeLocation | null;
  dislikes: FoodTag[];
  /** 칩에 없는 음식 직접 입력. 예) 오이, 고수 */
  customDislike: string;
  drinks: boolean;
}

/** 아직 아무것도 입력하지 않은 내 정보 */
export const emptyProfile: Profile = {
  name: "",
  home: null,
  dislikes: [],
  customDislike: "",
  drinks: true,
};
