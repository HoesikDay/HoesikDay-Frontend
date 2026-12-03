"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { BottomCtaBar, ctaButtonClass } from "@/components/common/BottomCta";
import PageHeader from "@/components/common/PageHeader";
import SegmentedTabs from "@/components/common/SegmentedTabs";
import { emptyProfile, loadProfile } from "@/components/profile/profileStorage";
import { useIsClient } from "@/hooks/useIsClient";
import type { HomeLocation } from "@/types/profile";

import { RoomLoading, RoomNotFound } from "../RoomStatus";
import { findRoom } from "../roomStore";
import type { PlaceCandidate, Room } from "../types";
import RouteCard from "./RouteCard";
import {
  kakaoMapUrl,
  mockRoutes,
  routeEnds,
  type RouteDirection,
  type RouteMode,
  type TransitRoute,
} from "./routes";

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
 * /meetings/[id]/route?to=place|home — 가는 길 (Figma 09-02).
 * 확정된 장소까지(회사에서 가기) / 확정된 장소에서 집까지(집에 가기) 대중교통 경로
 */
export default function RouteScreen() {
  const { id } = useParams<{ id: string }>();
  const isClient = useIsClient();
  if (!isClient) return <RoomLoading />;
  return <RouteLoader key={id} roomId={id} />;
}

function RouteLoader({ roomId }: { roomId: string }) {
  const [room] = useState(() => findRoom(roomId));
  if (!room) return <RoomNotFound />;
  const candidate = room.places.find((place) => place.id === room.confirmed?.placeId);
  // 참여 전이거나 아직 확정 전이면 가는 길이 없다
  if (!room.joined || !candidate) return <NotConfirmed roomId={room.id} />;
  return <RouteView room={room} candidate={candidate} />;
}

function RouteView({ room, candidate }: { room: Room; candidate: PlaceCandidate }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const direction: RouteDirection = searchParams.get("to") === "home" ? "home" : "place";
  const roomHref = `/meetings/${room.id}?tab=confirm`;

  const [home] = useState<HomeLocation | null>(() => (loadProfile() ?? emptyProfile).home);

  const goBack = () => {
    // 주소로 바로 들어왔으면 돌아갈 곳이 없으니 회식방 확정 탭으로
    if (window.history.length > 1) router.back();
    else router.replace(roomHref);
  };

  return (
    <main className="min-h-dvh bg-white pb-[130px]">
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

      {/* 방향이 바뀌면 고른 경로 종류·펼친 카드를 처음부터 */}
      <RouteList
        key={direction}
        room={room}
        candidate={candidate}
        direction={direction}
        home={home}
      />
    </main>
  );
}

function RouteList({
  room,
  candidate,
  direction,
  home,
}: {
  room: Room;
  candidate: PlaceCandidate;
  direction: RouteDirection;
  home: HomeLocation | null;
}) {
  const [mode, setMode] = useState<RouteMode | "all">("all");
  const routes = mockRoutes(room, candidate, direction, home);
  const [openId, setOpenId] = useState(routes[0]?.id);

  const ends = routeEnds(room, candidate, direction, home);
  const shown = mode === "all" ? routes : routes.filter((route) => route.mode === mode);
  const mapUrl = kakaoMapUrl(ends.from.query, ends.to.query);

  const badgeOf = (route: TransitRoute) =>
    route.id === routes[0].id
      ? { label: "최적", highlight: true }
      : route.transfers === 0
        ? { label: "환승 없음", highlight: false }
        : null;

  return (
    <>
      {/* 출발 → 도착 */}
      <div className="mx-6 mt-3.5 flex flex-col gap-[7px] rounded-lg bg-surface-box px-3.5 py-4">
        <EndRow dot="border-teal" label={ends.from.label} />
        <EndRow dot="border-red" label={ends.to.label} />
      </div>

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
              onClick={() => setMode(option.value)}
              className={`relative h-12 text-sub font-bold ${isActive ? "text-gray-900" : "text-gray-400"}`}
            >
              {option.label} {count}
              {isActive && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-gray-900" />}
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <p className="pt-12 text-center text-sub text-gray-500">이 방법으로 가는 길이 없어요</p>
      ) : (
        <ul>
          {shown.map((route) => (
            <RouteCard
              key={route.id}
              route={route}
              badge={badgeOf(route)}
              expanded={route.id === openId}
              lastTrain={null}
              detailUrl={mapUrl}
              onExpand={() => setOpenId(route.id)}
            />
          ))}
        </ul>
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

function EndRow({ dot, label }: { dot: string; label: string }) {
  return (
    <p className="flex items-center gap-2.5 text-sub font-bold text-gray-800">
      <span className={`size-[9px] shrink-0 rounded-full border-2 ${dot}`} />
      <span className="truncate">{label}</span>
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
