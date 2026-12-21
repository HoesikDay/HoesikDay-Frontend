import { BottomCtaBar, ctaButtonClass } from "@/components/common/BottomCta";

import { formatWon } from "../roomLogic";
import RouteCard from "./RouteCard";
import type { RouteMode, TaxiFare, TransitRoute } from "./routes";

const modeOptions: { value: RouteMode | "all"; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "bus", label: "버스" },
  { value: "subway", label: "지하철" },
  { value: "mixed", label: "버스+지하철" },
];

/** 경로 종류 탭 + 경로 카드 + 하단 카카오맵 버튼 */
export default function RouteTabs({
  routes,
  mapUrl,
  mode,
  onModeChange,
  openId,
  onExpand,
  lastTrain,
  taxi,
}: {
  routes: TransitRoute[];
  mapUrl: string;
  mode: RouteMode | "all";
  onModeChange: (mode: RouteMode | "all") => void;
  openId: string | null;
  onExpand: (id: string) => void;
  /** 집에 가는 길이면 내 막차 (버스만 타는 경로에는 보여 주지 않는다) */
  lastTrain: string | null;
  /** 집에 가는 길이면 택시비 (회식이 끝나는 시각 기준, 서버 계산). 없으면 null */
  taxi: TaxiFare | null;
}) {
  const shown = mode === "all" ? routes : routes.filter((route) => route.mode === mode);
  const badgeOf = (route: TransitRoute) =>
    route.id === routes[0].id
      ? { label: "최적", highlight: true }
      : route.transfers === 0
        ? { label: "환승 없음", highlight: false }
        : null;

  return (
    <>
      <div
        role="tablist"
        aria-label="경로 종류"
        className="mt-1 flex gap-5 border-b border-gray-100 px-6"
      >
        {modeOptions.map((option) => {
          const count =
            option.value === "all"
              ? routes.length
              : routes.filter((route) => route.mode === option.value).length;
          const isActive = mode === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onModeChange(option.value)}
              className={`relative h-12 text-sub font-bold ${isActive ? "text-gray-900" : "text-gray-400"}`}
            >
              {option.label} {count}
              {isActive && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-gray-900" />}
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <p className="pt-12 text-center text-sub text-gray-500">
          {routes.length === 0 ? "대중교통으로 가는 길이 없어요" : "이 방법으로 가는 길이 없어요"}
        </p>
      ) : (
        <ul>
          {shown.map((route) => (
            <RouteCard
              key={route.id}
              route={route}
              badge={badgeOf(route)}
              expanded={route.id === openId}
              lastTrain={route.mode !== "bus" ? lastTrain : null}
              detailUrl={mapUrl}
              onExpand={() => onExpand(route.id)}
            />
          ))}
        </ul>
      )}
      {/* 택시비: 막차와 상관없이 집에 가는 길이면 늘 보여 준다 */}
      {taxi && (
        <p className="mx-6 mt-4 rounded-xl bg-surface-box px-3.5 py-3 text-label text-gray-700">
          끝나고 택시 타면 약 <b className="font-bold text-gray-900">{formatWon(taxi.fare)}</b>
          {taxi.estimate && " (추정)"}
        </p>
      )}
      <p className="mt-3 text-center text-caption text-gray-500">경로 정보: 카카오 길찾기</p>

      <BottomCtaBar>
        <a href={mapUrl} target="_blank" rel="noreferrer" className={ctaButtonClass("secondary")}>
          카카오맵으로 보기
        </a>
      </BottomCtaBar>
    </>
  );
}
