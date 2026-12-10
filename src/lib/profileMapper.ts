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
  const codes = info.dietTags.map((tag) => tag.code);
  const dislikes = foodTags.filter((tag) => tag !== "없어요" && codes.includes(dietCodes[tag]));
  const customDislike = info.dietNote ?? "";
  return {
    name: info.name,
    home: toHome(info),
    // 서버에서는 "없어요"가 빈 목록이다
    dislikes: dislikes.length === 0 && !customDislike ? ["없어요"] : dislikes,
    customDislike,
    drinks: info.drinks,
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
