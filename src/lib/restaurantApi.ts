import type { PlaceCategory } from "@/components/create-meeting/types";

import { api } from "./api";

/** 음식점 API */

/** 음식 종류 코드 */
export type RestaurantCategory =
  "MEAT" | "KOREAN" | "CHINESE" | "JAPANESE" | "WESTERN" | "PUB" | "SEAFOOD" | "ETC";

/** 음식 종류 코드 → 화면 이름 */
export const categoryLabels: Record<RestaurantCategory, PlaceCategory> = {
  MEAT: "고기/구이",
  KOREAN: "한식",
  CHINESE: "중식",
  JAPANESE: "일식/이자카야",
  WESTERN: "양식",
  PUB: "호프/펍",
  SEAFOOD: "해산물",
  ETC: "기타",
};

export interface Restaurant {
  restaurantId: number;
  name: string;
  category: RestaurantCategory;
  roadAddress: string | null;
  /** 2km 안에 역이 없으면 null */
  nearestStation: { stationId: number; name: string } | null;
  /** 회사에서의 직선 거리 (m) */
  distanceMeters: number | null;
}

export interface RestaurantSearchResult {
  page: number;
  hasNext: boolean;
  restaurants: Restaurant[];
}

/**
 * 회식방 없이 가게 이름으로 검색 (회식 만들기, 토큰 없이 부를 수 있다).
 * 회사 주소(addressKey)에서 가까운 순으로 20건씩 온다. 음식점 데이터는 서울만 있다
 */
export function searchRestaurants(query: string, addressKey: string, page = 1) {
  const params = new URLSearchParams({ query, addressKey, page: String(page) });
  return api<RestaurantSearchResult>(`/api/restaurants?${params}`);
}
