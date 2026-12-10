import { stationLabel } from "@/types/location";
import type { HomeLocation } from "@/types/profile";

import { endMinutes } from "../roomLogic";
import type { PlaceCandidate, Room } from "../types";

/** 가는 길 방향: 회사 → 식당 / 식당 → 집 */
export type RouteDirection = "place" | "home";

/** 경로 종류 (전체 / 버스 / 지하철 / 버스+지하철 탭) */
export type RouteMode = "bus" | "subway" | "mixed";

/** 노선 모양: 막대 색, 글자 색, 동그라미 안 짧은 이름 */
export interface TransitLine {
  /** 예) 2호선, 간선 146 */
  name: string;
  /** 동그라미 안 글자. 예) 2, 146 */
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
  /** 요금 (원) */
  fare: number;
  transfers: number;
  legs: RouteLeg[];
  /** 처음 타는 곳 (펼친 카드의 "역삼역 승차") */
  board: { line: TransitLine; stop: string; toward: string; stops: number };
  /** 내리는 곳 */
  alight: string;
}

const lines = {
  subway2: { name: "2호선", short: "2", bg: "bg-line-2", text: "text-line-2" },
  busBranch: { name: "지선 3412", short: "3412", bg: "bg-bus-branch", text: "text-bus-branch" },
  busTrunk: { name: "간선 146", short: "146", bg: "bg-bus-trunk", text: "text-bus-trunk" },
} satisfies Record<string, TransitLine>;

/** "역삼역 도보 9분" → { station: "역삼역", walk: 9 } */
function parseWalk(walk: string | undefined, fallback: { station: string; walk: number }) {
  const match = walk?.match(/^(\S+역)\s*도보\s*(\d+)분/);
  return match ? { station: match[1], walk: Number(match[2]) } : fallback;
}

/** 집에서 가까운 역 (주소면 고를 때 불러온 가까운 역, 역이면 그 역). 걷는 시간은 목업 */
export function homeStation(home: HomeLocation) {
  if (home.type === "station") return { station: stationLabel(home.station), walk: 5 };
  return {
    station: home.nearestStation ? stationLabel(home.nearestStation) : (home.address.dong ?? "집"),
    walk: 7,
  };
}

/**
 * 가는 길 양 끝.
 * label은 화면 위쪽 상자에 (예: 서울 강남구 테헤란로 28, 사당동). 위 탭으로 방향을 알 수 있어 "회사·집"은 붙이지 않는다.
 * query는 카카오맵 검색어
 */
export function routeEnds(
  room: Room,
  candidate: PlaceCandidate,
  direction: RouteDirection,
  home: HomeLocation | null,
) {
  const place = { label: candidate.place.name, query: candidate.place.name };
  if (direction === "place") {
    return { from: { label: room.office.roadAddress, query: room.office.roadAddress }, to: place };
  }
  const homeLabel = !home
    ? ""
    : home.type === "station"
      ? stationLabel(home.station)
      : (home.address.dong ?? home.address.roadAddress);
  const homeQuery = !home
    ? ""
    : home.type === "station"
      ? stationLabel(home.station)
      : home.address.roadAddress;
  return { from: place, to: { label: homeLabel, query: homeQuery } };
}

/** 카카오맵 길찾기 링크 (출발·도착 이름으로 검색) */
export const kakaoMapUrl = (from: string, to: string) =>
  `https://map.kakao.com/?sName=${encodeURIComponent(from)}&eName=${encodeURIComponent(to)}`;

/**
 * 목업 경로 3개: 지하철(최적) / 버스+지하철 / 버스.
 * 최적 경로 시간은 장소 후보의 이동 시간(회사에서, 내 귀가)에 맞춘다.
 * - 회사 → 식당: 모두 시작 5분 전에 도착하도록 거꾸로 계산
 * - 식당 → 집: 모두 회식이 끝나는 시각에 출발
 * TODO: 카카오 길찾기 API로 바꾸기
 */
export function mockRoutes(
  room: Room,
  candidate: PlaceCandidate,
  direction: RouteDirection,
  home: HomeLocation | null,
): TransitRoute[] {
  const placeStation = parseWalk(candidate.place.walk, {
    station: candidate.place.station,
    walk: 3,
  });
  const officeStation = { station: room.office.dong, walk: 5 };
  const homeEnd = home ? homeStation(home) : { station: "집", walk: 7 };

  const [start, end] =
    direction === "place" ? [officeStation, placeStation] : [placeStation, homeEnd];
  const best = direction === "place" ? candidate.fromOffice : candidate.myHome;

  // 걷는 시간을 빼고 남는 탈것 시간 (너무 짧아지지 않게 최소 3분)
  const ride = (total: number, other = 0) => Math.max(3, total - start.walk - end.walk - other);
  const walk = (minutes: number): RouteLeg => ({ kind: "walk", minutes });

  // 경로마다 [모드, 요금, 환승, 구간]. 총 시간은 구간을 더한 값
  const plans: [RouteMode, number, number, RouteLeg[]][] = [
    [
      "subway",
      1550,
      0,
      [
        walk(start.walk),
        { kind: "subway", minutes: ride(best), line: lines.subway2 },
        walk(end.walk),
      ],
    ],
    [
      "mixed",
      1650,
      1,
      [
        walk(start.walk),
        { kind: "bus", minutes: 8, line: lines.busBranch },
        walk(3),
        { kind: "subway", minutes: ride(best + 4, 11), line: lines.subway2 },
        walk(end.walk),
      ],
    ],
    [
      "bus",
      1500,
      0,
      [
        walk(start.walk),
        { kind: "bus", minutes: ride(best + 9), line: lines.busTrunk },
        walk(end.walk),
      ],
    ],
  ];

  return plans.map(([mode, fare, transfers, legs], index) => {
    const minutes = legs.reduce((sum, leg) => sum + leg.minutes, 0);
    const departAt = direction === "place" ? room.startMinutes - 5 - minutes : endMinutes(room);
    const firstRide = legs.find((leg) => leg.line)!;
    return {
      id: `${direction}-${index}`,
      mode,
      minutes,
      departAt,
      arriveAt: departAt + minutes,
      fare,
      transfers,
      legs,
      board: {
        line: firstRide.line!,
        stop: firstRide.kind === "subway" ? start.station : `${start.station} 정류장`,
        toward: end.station,
        stops: Math.max(2, Math.round(firstRide.minutes / 3)),
      },
      alight: end.station,
    };
  });
}
