import { useState } from "react";

import LoadingCharacter from "@/components/common/LoadingCharacter";
import SmallButton from "@/components/common/SmallButton";
import type { HomeLocation } from "@/types/profile";

import { lastTrainStatus } from "../roomLogic";
import type { PlaceCandidate, Room } from "../types";
import { routeEnds, type RouteDirection, type RouteMode } from "./routes";
import RouteTabs from "./RouteTabs";
import { useRoutes } from "./useRoutes";

/** 출발 → 도착, 막차 안내, 경로 (불러오는 중·실패·지난 회식·집 없음·경로 목록) */
export default function RouteList({
  room,
  candidate,
  direction,
  home,
  onNeedsHome,
}: {
  room: Room;
  candidate: PlaceCandidate;
  direction: RouteDirection;
  home: HomeLocation | null;
  /** 서버가 집 정보가 없다고 할 때 → 집 입력 시트 */
  onNeedsHome: () => void;
}) {
  const [mode, setMode] = useState<RouteMode | "all">("all");
  const { state, retry } = useRoutes(room, direction, home);
  // 펼친 카드. 고르기 전에는 최적 경로(첫 번째)를 펼친다
  const [openId, setOpenId] = useState<string | null>(null);

  const ends = routeEnds(room, candidate, direction, home);
  const lastTrain = lastTrainStatus(room, candidate.lastTrain);

  return (
    <>
      {/* 출발 → 도착 */}
      <div className="mx-6 mt-3.5 flex flex-col gap-[7px] rounded-lg bg-surface-box px-3.5 py-4">
        <EndRow dot="border-teal" label={ends.from} />
        <EndRow dot="border-red" label={ends.to} />
      </div>

      {/* 막차가 끊기는 시간에 끝나면 택시 안내 (Figma 09-06) */}
      {direction === "home" && lastTrain?.kind === "missed" && (
        <p className="mx-6 mt-3 rounded-xl bg-red-50 px-3.5 py-3 text-label text-red-text">
          {/* 택시비는 경로 목록 아래에 따로 보여 준다 */}
          회식이 막차({candidate.lastTrain})보다 늦게 끝나요. 택시를 타야 해요
        </p>
      )}

      {state.status === "loading" && <LoadingCharacter title="길 찾는 중" className="pt-12" />}
      {state.status === "error" && (
        <RouteMessage message={state.message} action="다시 시도" onAction={retry} />
      )}
      {state.status === "done" && (
        <div className="px-6 pt-12 text-center" role="status">
          <p className="text-sub text-gray-500">지난 회식이라 가는 길을 보여 드리지 않아요</p>
        </div>
      )}
      {state.status === "needs-home" && (
        <RouteMessage
          message="집 정보가 있어야 집에 가는 길을 찾을 수 있어요"
          action="집 주소 입력하기"
          onAction={onNeedsHome}
        />
      )}
      {state.status === "ready" && (
        <RouteTabs
          routes={state.routes}
          mapUrl={state.mapUrl}
          mode={mode}
          onModeChange={setMode}
          openId={openId ?? state.routes[0]?.id ?? null}
          onExpand={setOpenId}
          lastTrain={direction === "home" ? candidate.lastTrain : null}
          taxi={state.taxi}
        />
      )}
    </>
  );
}

/** 경로를 못 받았을 때: 문구 + 버튼 (다시 시도, 집 주소 입력하기) */
function RouteMessage({
  message,
  action,
  onAction,
}: {
  message: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <div className="flex flex-col items-center px-6 pt-12 text-center" role="alert">
      <p className="text-sub text-gray-500">{message}</p>
      <SmallButton onClick={onAction} className="mt-5">
        {action}
      </SmallButton>
    </div>
  );
}

function EndRow({ dot, label }: { dot: string; label: string }) {
  return (
    <p className="flex items-start gap-2.5 text-sub font-bold text-gray-800">
      <span className={`mt-[7px] size-[9px] shrink-0 rounded-full border-2 ${dot}`} />
      <span className="min-w-0">{label}</span>
    </p>
  );
}
