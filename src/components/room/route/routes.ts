import type { RouteLegResponse, RouteResponse } from "@/lib/roomApi";
import { stationLabel } from "@/types/location";
import type { HomeLocation } from "@/types/profile";

import { endMinutes, formatWon } from "../roomLogic";
import type { PlaceCandidate, Room } from "../types";

/** 가는 길 방향: 회사 → 식당 / 식당 → 집 */
export type RouteDirection = "place" | "home";

/**
 * 확정 띠 "가는 길"을 눌렀을 때 먼저 열 방향.
 * 확정된 날 회식 시작 시각 전이면 식당 가는 길, 그 뒤면 집에 가는 길. 확정 전이면 식당 가는 길.
 * 지금 시각을 읽으므로 그릴 때가 아니라 누를 때 부른다
 */
export function routeDirectionNow(room: Room): RouteDirection {
  const date = room.confirmedInfo?.date;
  if (!date) return "place";
  // "2026-12-24" + 시작 시각(자정부터 몇 분) → 이 기기 시간대 기준 시작 순간
  const start = new Date(`${date}T00:00:00`);
  start.setMinutes(room.startMinutes);
  return Date.now() < start.getTime() ? "place" : "home";
}

/** 경로 종류 (전체 / 버스 / 지하철 / 버스+지하철 탭) */
export type RouteMode = "bus" | "subway" | "mixed";

/** 확정 장소 → 내 집 택시비 (가는 길 API HOME의 taxi). estimate면 직선거리로 어림한 값 */
export interface TaxiFare {
  fare: number;
  estimate: boolean;
}

/** "택시 약 ₩26,000", 어림한 값이면 뒤에 "(추정)" */
export function formatTaxi(taxi: TaxiFare) {
  return `택시 약 ${formatWon(taxi.fare)}${taxi.estimate ? " (추정)" : ""}`;
}

/** 노선 모양: 막대 색, 글자 색, 동그라미 안 짧은 이름 */
export interface TransitLine {
  /** 예) 2호선, 146 */
  name: string;
  /** 동그라미 안 글자 (2글자까지만 보인다). 예) 2, 신 */
  short: string;
  /** Tailwind 배경 클래스 (막대, 동그라미) */
  bg: string;
  /** Tailwind 글자 클래스 (노선 이름) */
  text: string;
}

/** 경로 한 구간: 걷기 / 지하철 / 버스 */
export interface RouteLeg {
  kind: "walk" | "subway" | "bus";
  minutes: number;
  /** 걷기에는 없음 */
  line?: TransitLine;
}

/** 경로 하나 (경로 카드 한 장) */
export interface TransitRoute {
  id: string;
  mode: RouteMode;
  minutes: number;
  /** 자정부터 몇 분 */
  departAt: number;
  arriveAt: number;
  /** 요금 (원). 하나로 정해지면 min = max. 모르면 null */
  fare: { min: number; max: number } | null;
  transfers: number;
  legs: RouteLeg[];
  /** 처음 타는 곳 (펼친 카드의 "역삼 승차"). 걷기만 있는 경로면 null */
  board: {
    line: TransitLine;
    stop: string;
    /** 타고 가는 역·정류장 수. 모르면 null */
    stops: number | null;
    /** 같은 구간에 탈 수 있는 다른 노선 수 ("146 외 2대") */
    otherLines: number;
  } | null;
  /** 마지막으로 내리는 곳. 모르면 null */
  alight: string | null;
}

/* ── 노선 색 (서버가 색을 주지 않아 노선 이름·종류로 정한다) ── */

/** Tailwind가 클래스를 찾을 수 있게 전체 이름을 그대로 적는다 */
const subwayColors: Record<string, Pick<TransitLine, "bg" | "text">> = {
  "1": { bg: "bg-line-1", text: "text-line-1" },
  "2": { bg: "bg-line-2", text: "text-line-2" },
  "3": { bg: "bg-line-3", text: "text-line-3" },
  "4": { bg: "bg-line-4", text: "text-line-4" },
  "5": { bg: "bg-line-5", text: "text-line-5" },
  "6": { bg: "bg-line-6", text: "text-line-6" },
  "7": { bg: "bg-line-7", text: "text-line-7" },
  "8": { bg: "bg-line-8", text: "text-line-8" },
  "9": { bg: "bg-line-9", text: "text-line-9" },
  신분당: { bg: "bg-line-shinbundang", text: "text-line-shinbundang" },
  수인분당: { bg: "bg-line-suinbundang", text: "text-line-suinbundang" },
  경의중앙: { bg: "bg-line-gyeongui", text: "text-line-gyeongui" },
  공항: { bg: "bg-line-airport", text: "text-line-airport" },
};

const busColors = {
  trunk: { bg: "bg-bus-trunk", text: "text-bus-trunk" },
  branch: { bg: "bg-bus-branch", text: "text-bus-branch" },
  express: { bg: "bg-bus-express", text: "text-bus-express" },
};

/** 색을 정하지 못한 노선 */
const otherColor = { bg: "bg-gray-600", text: "text-gray-700" };

function subwayLine(name: string): TransitLine {
  // "9호선", "9호선(급행)" → 9
  const number = name.match(/^(\d)호선/)?.[1];
  if (number) return { name, short: number, ...(subwayColors[number] ?? otherColor) };
  // 이름 앞부분으로 찾는다: "신분당선" → 신분당, "수인분당선"·"분당선" → 수인분당
  const key =
    Object.keys(subwayColors).find((prefix) => isNaN(Number(prefix)) && name.startsWith(prefix)) ??
    (name.startsWith("분당") ? "수인분당" : name.startsWith("경의") ? "경의중앙" : undefined);
  return { name, short: name.slice(0, 1), ...(key ? subwayColors[key] : otherColor) };
}

function busLine(name: string, type: string | null): TransitLine {
  const color = !type
    ? busColors.trunk
    : /지선|마을/.test(type)
      ? busColors.branch
      : /광역|직행|좌석|공항/.test(type)
        ? busColors.express
        : busColors.trunk;
  // 종류(간선·마을 등)는 색으로만 보여 주고 이름에는 붙이지 않는다
  return { name, short: name, ...color };
}

function toLine(leg: RouteLegResponse): TransitLine | undefined {
  if (leg.kind === "WALK" || !leg.lineName) return undefined;
  return leg.kind === "SUBWAY" ? subwayLine(leg.lineName) : busLine(leg.lineName, leg.lineType);
}

/* ── 서버 경로 → 화면 경로 ── */

const modeOf: Record<RouteResponse["type"], RouteMode> = {
  SUBWAY: "subway",
  BUS: "bus",
  BUS_AND_SUBWAY: "mixed",
};

/**
 * 서버 경로(부르는 시점 기준)를 회식 시간에 맞춘 경로로.
 * - 회사 → 식당: 시작 5분 전에 도착하도록 거꾸로 계산
 * - 식당 → 집: 회식이 끝나는 시각에 출발
 */
export function toTransitRoute(
  route: RouteResponse,
  index: number,
  room: Room,
  direction: RouteDirection,
): TransitRoute {
  const departAt = direction === "place" ? room.startMinutes - 5 - route.minutes : endMinutes(room);
  const legs = route.legs.map((leg): RouteLeg => ({
    kind: leg.kind === "WALK" ? "walk" : leg.kind === "SUBWAY" ? "subway" : "bus",
    minutes: leg.minutes,
    line: toLine(leg),
  }));

  const rides = route.legs.filter((leg) => leg.kind !== "WALK");
  const first = rides[0];
  const firstLine = first && toLine(first);
  return {
    id: `${direction}-${index}`,
    mode: modeOf[route.type],
    minutes: route.minutes,
    departAt,
    arriveAt: departAt + route.minutes,
    fare: route.fare,
    transfers: route.transfers,
    legs,
    board:
      first && firstLine && first.boardStop
        ? {
            line: firstLine,
            stop: first.boardStop,
            stops: first.stopCount,
            otherLines: first.otherLineCount,
          }
        : null,
    alight: rides.at(-1)?.alightStop ?? null,
  };
}

/** 요금 글자: 1,550원 / 1,650~3,200원 / 모르면 null */
export function formatFare(fare: TransitRoute["fare"]) {
  if (!fare) return null;
  const won = (value: number) => value.toLocaleString("ko-KR");
  return fare.min === fare.max ? `${won(fare.min)}원` : `${won(fare.min)}~${won(fare.max)}원`;
}

/**
 * 가는 길 양 끝 이름 (화면 위쪽 상자, 예: 서울 강남구 테헤란로 28, 사당동).
 * 위 탭으로 방향을 알 수 있어 "회사·집"은 붙이지 않는다
 */
export function routeEnds(
  room: Room,
  candidate: PlaceCandidate,
  direction: RouteDirection,
  home: HomeLocation | null,
) {
  const place = candidate.place.name;
  if (direction === "place") return { from: room.office.roadAddress, to: place };
  const homeLabel = !home
    ? ""
    : home.type === "station"
      ? stationLabel(home.station)
      : (home.address.dong ?? home.address.roadAddress);
  return { from: place, to: homeLabel };
}
