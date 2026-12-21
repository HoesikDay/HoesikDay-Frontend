import { api } from "./api";

/** 가는 길 API (확정 탭) */

/** 경로 한 구간. 걷기(WALK)에는 노선·정거장 칸이 null */
export interface RouteLegResponse {
  kind: "WALK" | "SUBWAY" | "BUS";
  /** 분. 구간을 모두 더하면 경로의 minutes */
  minutes: number;
  distanceMeters: number;
  /** 노선 이름 (9호선, 4312 등) */
  lineName: string | null;
  /** 노선 종류 (지하철 일반·급행, 버스 간선·지선·마을·광역·직행·심야 등) */
  lineType: string | null;
  /** 같은 구간에 탈 수 있는 다른 노선 수 ("147 외 2대"의 2) */
  otherLineCount: number;
  boardStop: string | null;
  alightStop: string | null;
  /** 타고 가는 역·정류장 수 (탄 곳 제외) */
  stopCount: number | null;
}

/** 경로 하나 */
export interface RouteResponse {
  type: "SUBWAY" | "BUS" | "BUS_AND_SUBWAY";
  /** 총 시간 (분, 걷는 시간 포함, 기다리는 시간 제외) */
  minutes: number;
  distanceMeters: number;
  transfers: number;
  /** 요금 (원). 하나로 정해지면 min = max. 카카오가 안 주면 null */
  fare: { min: number; max: number } | null;
  legs: RouteLegResponse[];
}

/**
 * 확정 장소 → 내 집 택시비. 회식이 끝나는 시각에 탄다고 보고 계산한다 (심야 할증 포함, 100원 단위).
 * KAKAO: 카카오모빌리티 요금(실제 도로·그 시각의 막힘), ESTIMATE: 직선거리로 어림 (화면에 "추정")
 */
export interface TaxiFareResponse {
  fare: number;
  source: "KAKAO" | "ESTIMATE";
}

export interface RoutesResponse {
  /** 카카오맵 길찾기 링크 */
  mapUrl: string;
  /** 총 시간 짧은 순 (첫 번째가 최적). 없으면 [] */
  routes: RouteResponse[];
  /** 집에 가는 길(HOME)만 있다. PLACE이거나 못 받았으면 null (예전 서버는 이 값이 없다) */
  taxi?: TaxiFareResponse | null;
}

/**
 * 가는 길 (카카오 대중교통 길찾기, 부르는 시점 기준).
 * PLACE = 내 출발 회사 → 확정 장소, HOME = 확정 장소 → 내 집.
 * 확정 전 409 ROUTE_409, 지난 회식 409 ROUTE_409_2, 집 없음 400 ROUTE_400_1, 위치 모름 400 ROUTE_400_2,
 * 카카오 장애·오늘 한도 초과 503 ROUTE_503
 */
export function getRoutes(roomId: number, to: "PLACE" | "HOME") {
  return api<RoutesResponse>(`/api/rooms/${roomId}/routes?to=${to}`);
}
