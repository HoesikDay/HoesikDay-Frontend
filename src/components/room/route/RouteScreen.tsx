"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import houseIcon from "@/assets/images/icons/house.png";
import { BottomCtaBar, ctaButtonClass } from "@/components/common/BottomCta";
import LoadingCharacter from "@/components/common/LoadingCharacter";
import PageHeader from "@/components/common/PageHeader";
import SegmentedTabs from "@/components/common/SegmentedTabs";
import Toast, { useToast } from "@/components/common/Toast";
import HomeSheet from "@/components/profile/sheets/HomeSheet";
import { errorMessage } from "@/lib/api";
import type { HomeLocation } from "@/types/profile";

import { updateMyHomeOrDiet } from "../memberActions";
import { formatWon, lastTrainStatus } from "../roomLogic";
import { RoomGate } from "../RoomStatus";
import type { PlaceCandidate, Room } from "../types";
import RouteCard from "./RouteCard";
import {
  routeEnds,
  type RouteDirection,
  type RouteMode,
  type TaxiFare,
  type TransitRoute,
} from "./routes";
import { useRoutes } from "./useRoutes";

const directionOptions: { value: RouteDirection; label: string }[] = [
  { value: "place", label: "회사에서 가기" },
  { value: "home", label: "집에 가기" },
];

const modeOptions: { value: RouteMode | "all"; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "bus", label: "버스" },
  { value: "subway", label: "지하철" },
  { value: "mixed", label: "버스+지하철" },
];

/**
 * /meetings/[id]/route?to=place|home — 가는 길 (Figma 09-02, 09-03, 09-06, 09-07).
 * 확정된 장소까지(회사에서 가기) / 확정된 장소에서 집까지(집에 가기) 대중교통 경로
 */
export default function RouteScreen() {
  const { id } = useParams<{ id: string }>();
  return (
    <RoomGate key={id} roomId={id}>
      {(room) => {
        const candidate = room.places.find((place) => place.id === room.confirmed?.placeId);
        // 아직 확정 전이면 가는 길이 없다
        if (!candidate) return <NotConfirmed roomId={room.id} />;
        return <RouteView room={room} candidate={candidate} />;
      }}
    </RoomGate>
  );
}

function RouteView({ room, candidate }: { room: Room; candidate: PlaceCandidate }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const direction: RouteDirection = searchParams.get("to") === "home" ? "home" : "place";
  const roomHref = `/meetings/${room.id}?tab=confirm`;

  const home = room.myProfile.home;
  const [editingHome, setEditingHome] = useState(false);

  const goBack = () => {
    // 주소로 바로 들어왔으면 돌아갈 곳이 없으니 회식방 확정 탭으로
    if (window.history.length > 1) router.back();
    else router.replace(roomHref);
  };

  /** 집 바꾸기 (내 정보에 저장, 회식방 내 정보에도 바로 반영). 실패하면 시트를 열어 둔 채 알려 준다 */
  const [toast, showToast] = useToast();
  const [savingHome, setSavingHome] = useState(false);
  const saveHome = async (next: HomeLocation) => {
    if (savingHome) return;
    setSavingHome(true);
    try {
      await updateMyHomeOrDiet(room, { home: next });
      setEditingHome(false);
    } catch (error) {
      showToast(errorMessage(error));
    } finally {
      setSavingHome(false);
    }
  };

  const needsHome = direction === "home" && !home;

  return (
    <main className={`min-h-dvh bg-white ${needsHome ? "pb-10" : "pb-[130px]"}`}>
      <PageHeader onBack={goBack} title="가는 길" />
      <div className="px-6 pt-2">
        <SegmentedTabs
          label="가는 길 방향"
          options={directionOptions}
          value={direction}
          // replace: 방향을 바꿔도 뒤로가기는 한 번에 회식방으로
          onChange={(next) => router.replace(`?to=${next}`, { scroll: false })}
        />
      </div>

      {needsHome ? (
        <div className="flex flex-col items-center pt-[60px] text-center">
          <Image src={houseIcon} alt="" sizes="52px" draggable={false} className="size-[52px]" />
          <p className="mt-4 text-body text-gray-500">
            집 근처 역을 알려주시면
            <br />
            집에 가는 길을 찾아드려요
          </p>
          <button
            type="button"
            onClick={() => setEditingHome(true)}
            className="mt-6 flex h-[38px] items-center rounded-md bg-primary-50 px-4 text-label font-bold text-primary-dark"
          >
            집 주소 입력하기
          </button>
        </div>
      ) : (
        // 방향이 바뀌면 고른 경로 종류·펼친 카드를 처음부터
        <RouteList
          key={direction}
          room={room}
          candidate={candidate}
          direction={direction}
          home={home}
          onNeedsHome={() => setEditingHome(true)}
        />
      )}

      {editingHome && (
        <HomeSheet initial={home} onClose={() => setEditingHome(false)} onConfirm={saveHome} />
      )}
      <Toast message={toast} />
    </main>
  );
}

function RouteList({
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

/** 경로 종류 탭 + 경로 카드 + 하단 카카오맵 버튼 */
function RouteTabs({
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
      <button
        type="button"
        onClick={onAction}
        className="mt-5 flex h-[38px] items-center rounded-md bg-primary-50 px-4 text-label font-bold text-primary-dark"
      >
        {action}
      </button>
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

/** 참여 전이거나 확정 전이라 가는 길을 볼 수 없을 때 */
function NotConfirmed({ roomId }: { roomId: string }) {
  const router = useRouter();
  return (
    <main className="min-h-dvh bg-white">
      <PageHeader onBack={() => router.back()} title="가는 길" />
      <div className="flex flex-col items-center pt-[60px] text-center">
        <p className="text-body text-gray-500">장소가 확정되면 가는 길을 알려드려요</p>
        <Link
          href={`/meetings/${roomId}`}
          className="mt-6 flex h-[38px] items-center rounded-md bg-primary-50 px-4 text-label font-bold text-primary-dark"
        >
          회식방으로
        </Link>
      </div>
    </main>
  );
}
