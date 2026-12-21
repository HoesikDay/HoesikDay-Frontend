import { foodTags, type FoodTag, type HomeLocation, type Profile } from "@/types/profile";

import type { DietCode, MyInfoRequest, MyInfoResponse } from "./userApi";

/** 화면의 내 정보(Profile)와 서버 형식을 서로 바꾼다 */

const dietCodes: Record<Exclude<FoodTag, "없어요">, DietCode> = {
  해산물: "SEAFOOD",
  갑각류: "CRUSTACEAN",
  "날것·회": "RAW",
  "매운 음식": "SPICY",
  돼지고기: "PORK",
  소고기: "BEEF",
  유제품: "DAIRY",
  비건: "VEGAN",
};

/** 서버 → 화면 */
export function toProfile(info: MyInfoResponse): Profile {
  return {
    name: info.name,
    home: toHome(info),
    ...toDiet(info.dietTags, info.dietNote),
    drinks: info.drinks,
  };
}

/** 서버 못 먹는 음식(코드 목록 + 직접 입력) → 화면 칩 + 직접 입력 */
export function toDiet(
  dietTags: { code: DietCode }[],
  dietNote: string | null,
): Pick<Profile, "dislikes" | "customDislike"> {
  const codes = dietTags.map((tag) => tag.code);
  const dislikes = foodTags.filter((tag) => tag !== "없어요" && codes.includes(dietCodes[tag]));
  const customDislike = dietNote ?? "";
  // 서버에서는 "없어요"가 빈 목록이다
  return {
    dislikes: dislikes.length === 0 && !customDislike ? ["없어요"] : dislikes,
    customDislike,
  };
}

function toHome(info: MyInfoResponse): HomeLocation | null {
  if (info.homeType === "STA") {
    return info.homeStation ? { type: "station", station: info.homeStation } : null;
  }
  if (!info.homeRoadAddress || !info.homeAddressKey) return null;
  return {
    type: "address",
    // 내 정보 응답에는 동·건물 이름이 없다
    address: {
      roadAddress: info.homeRoadAddress,
      addressKey: info.homeAddressKey,
      dong: null,
      buildingName: null,
    },
    nearestStation: info.homeNearestStation,
  };
}

/** 화면 → 서버 (전체 항목) */
export function toMyInfoRequest(profile: Profile): MyInfoRequest {
  return {
    name: profile.name.trim(),
    ...toHomeRequest(profile.home),
    dietTags: profile.dislikes.flatMap((tag) => (tag === "없어요" ? [] : [dietCodes[tag]])),
    dietNote: profile.customDislike.trim() || null,
    drinks: profile.drinks,
  };
}

function toHomeRequest(
  home: HomeLocation | null,
): Pick<MyInfoRequest, "homeStationId" | "homeRoadAddress" | "homeAddressKey"> {
  if (!home) return {};
  if (home.type === "station") return { homeStationId: home.station.stationId };
  return {
    homeRoadAddress: home.address.roadAddress,
    homeAddressKey: home.address.addressKey,
  };
}

/** 바뀐 항목만 골라 수정 요청으로 만든다. 바뀐 게 없으면 {} */
export function toMyInfoChanges(before: Profile, after: Profile): Partial<MyInfoRequest> {
  const prev = toMyInfoRequest(before);
  const next = toMyInfoRequest(after);
  const changes: Partial<MyInfoRequest> = {};

  if (prev.name !== next.name) changes.name = next.name;
  if (prev.dietTags.join() !== next.dietTags.join()) changes.dietTags = next.dietTags;
  if (prev.dietNote !== next.dietNote) changes.dietNote = next.dietNote;
  if (prev.drinks !== next.drinks) changes.drinks = next.drinks;
  // 주소는 도로명과 addressKey를 꼭 같이 보내야 해서 집은 한 묶음으로 비교한다
  if (
    prev.homeStationId !== next.homeStationId ||
    prev.homeRoadAddress !== next.homeRoadAddress ||
    prev.homeAddressKey !== next.homeAddressKey
  ) {
    Object.assign(changes, toHomeRequest(after.home));
  }
  return changes;
}
