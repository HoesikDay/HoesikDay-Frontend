import Image from "next/image";

import chevronRight from "@/assets/icons/chevron-right.svg";
import { format24h } from "@/components/create-meeting/format";

import { formatFare, type RouteLeg, type TransitRoute } from "./routes";

/** 막대 칸이 이 비율보다 좁으면 안의 "9분" 글자를 숨긴다 */
const LABEL_MIN_RATIO = 0.07;

/**
 * 경로 카드 한 장 (Figma 09-02).
 * 접혀 있으면 시간·막대만, 펼치면 승차·하차 정보와 "상세보기"
 */
export default function RouteCard({
  route,
  badge,
  expanded,
  lastTrain,
  detailUrl,
  onExpand,
}: {
  route: TransitRoute;
  /** 위쪽 작은 이름표: "최적"(보라) / "환승 없음"(회색) */
  badge: { label: string; highlight: boolean } | null;
  expanded: boolean;
  /** 집에 가는 길이면 승차 줄에 빨갛게 "막차 00:10" */
  lastTrain: string | null;
  /** 상세보기 → 카카오맵 길찾기 */
  detailUrl: string;
  onExpand: () => void;
}) {
  const { board } = route;
  const summary = [
    `${format24h(route.departAt)} 출발`,
    `${format24h(route.arriveAt)} 도착`,
    formatFare(route.fare),
  ]
    .filter(Boolean)
    .join(" · ");
  // 승차 줄 아래: "4개 역 이동 · 다른 노선 2개" (서버가 종착역 방향은 주지 않는다)
  const boardInfo = board
    ? [
        board.stops !== null
          ? `${board.stops}개 ${route.mode === "bus" ? "정류장" : "역"} 이동`
          : null,
        board.otherLines > 0 ? `다른 노선 ${board.otherLines}개` : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : "";

  return (
    <li className="border-b-8 border-surface-box last:border-b-0">
      <button
        type="button"
        onClick={onExpand}
        aria-expanded={expanded}
        disabled={expanded}
        className="block w-full px-6 pt-[18px] pb-5 text-left"
      >
        {badge && (
          <p
            className={`mb-1 text-small font-bold ${badge.highlight ? "text-primary" : "text-gray-500"}`}
          >
            {badge.label}
          </p>
        )}
        <div className="flex items-baseline">
          <p className="text-time text-gray-900">{route.minutes}분</p>
          <p className="ml-2 min-w-0 flex-1 text-caption text-gray-500">{summary}</p>
          {!expanded && (
            <span className="ml-2 flex size-5 shrink-0 items-center justify-center self-center">
              <Image src={chevronRight} alt="" draggable={false} />
            </span>
          )}
        </div>
        <RouteBar legs={route.legs} total={route.minutes} />
      </button>

      {expanded && (
        <div className="-mt-1 px-6 pb-5">
          {board && (
            <div className="grid grid-cols-[92px_1fr] gap-y-[11px]">
              {/* 동그라미 가운데에 노선 이름·역 이름 글씨 가운데를 맞춘다 (Figma 09-02).
                  글꼴 탓에 글씨가 1px 위로 떠 보여, 글씨는 두고 동그라미만 1px 올린다. 긴 노선 이름은 줄을 바꾼다 */}
              <p className="flex items-start gap-[5px] pr-2 text-caption font-bold">
                <span
                  className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] leading-none font-bold text-white ${board.line.bg}`}
                >
                  {board.line.short.length > 2 ? "" : board.line.short}
                </span>
                <span className={`min-w-0 pt-px leading-5 break-all ${board.line.text}`}>
                  {board.line.name}
                </span>
              </p>
              <div>
                <p className="text-sub font-bold text-gray-900">{board.stop} 승차</p>
                {(boardInfo || lastTrain) && (
                  <p className="text-caption text-gray-500">
                    {boardInfo}
                    {lastTrain && (
                      <>
                        {boardInfo && " · "}
                        <b className="font-bold text-red">막차 {lastTrain}</b>
                      </>
                    )}
                  </p>
                )}
              </div>
              {route.alight && (
                <>
                  <p className="pl-0.5 text-caption leading-[22px] text-gray-500">하차</p>
                  <p className="text-sub font-bold text-gray-900">{route.alight}</p>
                </>
              )}
            </div>
          )}
          <a
            href={detailUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex h-6 items-center text-caption text-gray-500"
          >
            상세보기 ›
          </a>
        </div>
      )}
    </li>
  );
}

/** 걷기(회색)·버스·지하철(노선 색) 칸을 시간 비율대로 이어 붙인 막대 */
function RouteBar({ legs, total }: { legs: RouteLeg[]; total: number }) {
  return (
    <div className="mt-[15px] flex h-[18px] gap-0.5" aria-hidden>
      {legs.map((leg, index) => (
        <span
          key={index}
          className={`flex items-center justify-center overflow-hidden text-micro font-bold ${
            leg.line ? `${leg.line.bg} text-white` : "bg-gray-200 text-gray-500"
          }`}
          style={{ flexGrow: leg.minutes, flexBasis: 0 }}
        >
          {leg.minutes / total >= LABEL_MIN_RATIO && `${leg.minutes}분`}
        </span>
      ))}
    </div>
  );
}
