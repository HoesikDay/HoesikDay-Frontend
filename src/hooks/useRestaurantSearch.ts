import { useCallback } from "react";

import type { Place } from "@/components/create-meeting/types";
import { categoryLabels, searchRestaurants, type Restaurant } from "@/lib/restaurantApi";
import { stationLabel } from "@/types/location";

import { FAST_SEARCH_DELAY } from "./useDebouncedValue";
import { usePagedSearch } from "./usePagedSearch";

/** 서버 가게 → 화면의 장소 후보 */
export const restaurantToPlace = (restaurant: Restaurant): Place => ({
  id: `restaurant-${restaurant.restaurantId}`,
  restaurantId: restaurant.restaurantId,
  name: restaurant.name,
  category: categoryLabels[restaurant.category],
  station: restaurant.nearestStation && stationLabel(restaurant.nearestStation),
  address: restaurant.roadAddress ?? undefined,
  distanceMeters: restaurant.distanceMeters ?? undefined,
});

/** 가게 이름 검색. 회사 주소(addressKey)에서 가까운 순. 동작은 usePagedSearch 참고 */
export function useRestaurantSearch(keyword: string, addressKey: string) {
  const fetchPage = useCallback(
    async (query: string, page: number) => {
      const { restaurants, ...rest } = await searchRestaurants(query, addressKey, page);
      return { ...rest, items: restaurants.map(restaurantToPlace) };
    },
    [addressKey],
  );
  const { items, ...search } = usePagedSearch(keyword, 1, fetchPage, FAST_SEARCH_DELAY);
  return { ...search, places: items };
}
