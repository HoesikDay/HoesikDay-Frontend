"use client";

import { useCallback, useEffect, useState } from "react";

import { ApiError, errorMessage } from "@/lib/api";
import { getRoutes, type RoutesResponse } from "@/lib/routeApi";
import type { HomeLocation } from "@/types/profile";

import type { Room } from "../types";
import { toTransitRoute, type RouteDirection, type TaxiFare, type TransitRoute } from "./routes";

export type RoutesState =
  | { status: "loading" }
  /** 서버가 집 정보가 없다고 함 (ROUTE_400_1) → 집 입력 안내 */
  | { status: "needs-home" }
  /** 지난 회식이라 서버가 가는 길을 찾지 않음 (ROUTE_409_2). 다시 시도해도 같다 */
  | { status: "done" }
  | { status: "error"; message: string }
  /** routes: 총 시간 짧은 순 (첫 번째가 최적). 없으면 []. taxi: 집에 가는 길만 (못 받으면 null) */
  | { status: "ready"; routes: TransitRoute[]; mapUrl: string; taxi: TaxiFare | null };

type Loaded =
  | { key: string; result: "ok"; response: RoutesResponse }
  | { key: string; result: "needs-home" }
  | { key: string; result: "done" }
  | { key: string; result: "error"; message: string };

/**
 * 가는 길 (GET /api/rooms/{roomId}/routes). 카카오 대중교통 길찾기를 서버가 대신 부른다.
 * 확정 장소나 출발지(회사에서 가기는 내 회사, 집에 가기는 내 집)가 바뀌면 다시 받고, retry로 다시 받을 수 있다.
 * 서버 경로는 부르는 시점 기준이라, 출발·도착 시각은 그릴 때 회식 시간으로 계산한다
 */
export function useRoutes(room: Room, direction: RouteDirection, home: HomeLocation | null) {
  const roomId = room.id;
  const placeId = room.confirmed?.placeId ?? "";
  // "다시 시도"를 누르면 1 늘려서 다시 받는다
  const [attempt, setAttempt] = useState(0);
  const endKey = direction === "place" ? room.office.roadAddress : homeKeyOf(home);
  const key = [roomId, placeId, direction, endKey, attempt].join("|");
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    if (!placeId) return;
    let ignore = false;
    getRoutes(Number(roomId), direction === "place" ? "PLACE" : "HOME").then(
      (response) => !ignore && setLoaded({ key, result: "ok", response }),
      (error) => {
        if (ignore) return;
        const code = error instanceof ApiError ? error.code : null;
        setLoaded(
          code === "ROUTE_400_1"
            ? { key, result: "needs-home" }
            : code === "ROUTE_409_2"
              ? { key, result: "done" }
              : { key, result: "error", message: errorMessage(error) },
        );
      },
    );
    return () => {
      ignore = true;
    };
  }, [key, roomId, placeId, direction]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  // 다른 조건으로 받은 결과면 아직 불러오는 중이다
  let state: RoutesState;
  if (!loaded || loaded.key !== key) state = { status: "loading" };
  else if (loaded.result === "needs-home") state = { status: "needs-home" };
  else if (loaded.result === "done") state = { status: "done" };
  else if (loaded.result === "error") state = { status: "error", message: loaded.message };
  else {
    state = {
      status: "ready",
      mapUrl: loaded.response.mapUrl,
      taxi: toTaxiFare(loaded.response),
      routes: loaded.response.routes.map((route, index) =>
        toTransitRoute(route, index, room, direction),
      ),
    };
  }
  return { state, retry };
}

function toTaxiFare(response: RoutesResponse): TaxiFare | null {
  const taxi = response.taxi;
  return taxi ? { fare: taxi.fare, estimate: taxi.source === "ESTIMATE" } : null;
}

/** 집이 바뀌었는지 알아보는 값 */
function homeKeyOf(home: HomeLocation | null) {
  if (!home) return "";
  return home.type === "station"
    ? `station:${home.station.stationId}`
    : `address:${home.address.roadAddress}`;
}
