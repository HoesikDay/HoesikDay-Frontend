"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import houseIcon from "@/assets/images/icons/house.png";
import PageHeader from "@/components/common/PageHeader";
import SegmentedTabs from "@/components/common/SegmentedTabs";
import SmallButton, { smallButtonClass } from "@/components/common/SmallButton";
import Toast, { useToast } from "@/components/common/Toast";
import HomeSheet from "@/components/profile/sheets/HomeSheet";
import { errorMessage } from "@/lib/api";
import type { HomeLocation } from "@/types/profile";

import { updateMyHomeOrDiet } from "../memberActions";
import { RoomGate } from "../RoomStatus";
import type { PlaceCandidate, Room } from "../types";
import RouteList from "./RouteList";
import type { RouteDirection } from "./routes";

const directionOptions: { value: RouteDirection; label: string }[] = [
  { value: "place", label: "회사에서 가기" },
  { value: "home", label: "집에 가기" },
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
          <SmallButton onClick={() => setEditingHome(true)} className="mt-6">
            집 주소 입력하기
          </SmallButton>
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

/** 참여 전이거나 확정 전이라 가는 길을 볼 수 없을 때 */
function NotConfirmed({ roomId }: { roomId: string }) {
  const router = useRouter();
  return (
    <main className="min-h-dvh bg-white">
      <PageHeader onBack={() => router.back()} title="가는 길" />
      <div className="flex flex-col items-center pt-[60px] text-center">
        <p className="text-body text-gray-500">장소가 확정되면 가는 길을 알려드려요</p>
        <Link href={`/meetings/${roomId}`} className={`mt-6 ${smallButtonClass}`}>
          회식방으로
        </Link>
      </div>
    </main>
  );
}
