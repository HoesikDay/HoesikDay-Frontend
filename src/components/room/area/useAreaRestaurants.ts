import { useCallback } from "react";

import { toCategoryCode } from "@/components/create-meeting/roomRequest";
import type { Place, PlaceCategory } from "@/components/create-meeting/types";
import { FAST_SEARCH_DELAY } from "@/hooks/useDebouncedValue";
import { usePagedSearch } from "@/hooks/usePagedSearch";
import { restaurantToPlace } from "@/hooks/useRestaurantSearch";
import { getAreaRestaurants } from "@/lib/venueApi";

/**
 * 동네 가게 한 곳.
 * - distanceMeters: 기준 역에서의 직선 거리 (m)
 * - added: 받아 올 때 이미 이 회식의 장소 후보였는지
 */
export type AreaRestaurant = Place & { added: boolean };

/**
 * 역에서 1km 안 가게 (GET /api/rooms/{roomId}/areas/{stationId}/restaurants).
 * 역에서 가까운 순으로 20건씩, loadMore로 이어 받는다. 검색어가 없으면 전체 가게.
 * 음식 종류를 바꾸면 처음부터 다시 받는다 (부르는 쪽에서 key로 새로 그린다)
 */
export function useAreaRestaurants(
  roomId: string,
  stationId: number,
  keyword: string,
  category: PlaceCategory | null,
) {
  const fetchPage = useCallback(
    async (query: string, page: number) => {
      const { restaurants, ...rest } = await getAreaRestaurants(Number(roomId), stationId, {
        query,
        category: category && toCategoryCode(category),
        page,
      });
      return {
        ...rest,
        items: restaurants.map((restaurant) => ({
          ...restaurantToPlace(restaurant),
          added: restaurant.added,
        })),
      };
    },
    [roomId, stationId, category],
  );
  // 검색어가 비어 있어도 부른다 (최소 0글자)
  const { items, ...search } = usePagedSearch(keyword, 0, fetchPage, FAST_SEARCH_DELAY);
  return { ...search, restaurants: items };
}
