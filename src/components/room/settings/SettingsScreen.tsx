"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import PageHeader from "@/components/common/PageHeader";
import Switch from "@/components/common/Switch";
import TimeWheelSheet from "@/components/create-meeting/sheets/TimeWheelSheet";
import {
  durationOptions,
  endTimeLabel,
  formatKoreanTime,
} from "@/components/create-meeting/format";
import { useIsClient } from "@/hooks/useIsClient";

import { formatWon, isHost } from "../roomLogic";
import { RoomLoading, RoomNotFound } from "../RoomStatus";
import { deleteRoom, findRoom, saveRoom } from "../roomStore";
import type { Room } from "../types";
import BudgetSheet from "./sheets/BudgetSheet";
import DurationSheet from "./sheets/DurationSheet";
import OfficeAddressSheet from "./sheets/OfficeAddressSheet";
import RoomNameSheet from "./sheets/RoomNameSheet";

type SheetName = "name" | "office" | "time" | "duration" | "budget";

/**
 * /meetings/[id]/settings — 회식 설정 (Figma 11-01 공식, 11-09 번개). 방장만 들어온다.
 * 줄마다 "변경"을 누르면 시트가 열리고, 바꾸면 바로 저장된다.
 * 번개 회식은 1인 예산과 "안 돼요" 익명이 없다
 */
export default function SettingsScreen() {
  const { id } = useParams<{ id: string }>();
  const isClient = useIsClient();
  if (!isClient) return <RoomLoading />;
  return <SettingsLoader key={id} roomId={id} />;
}

function SettingsLoader({ roomId }: { roomId: string }) {
  const router = useRouter();
  const [room] = useState(() => findRoom(roomId));
  const allowed = room !== null && room.joined && isHost(room);

  // 방장이 아니면(주소로 직접 들어온 경우) 회식방으로 돌려보낸다
  useEffect(() => {
    if (room && !allowed) router.replace(`/meetings/${room.id}`);
  }, [room, allowed, router]);

  if (!room) return <RoomNotFound />;
  if (!allowed) return <RoomLoading />;
  return <SettingsView initial={room} />;
}

function SettingsView({ initial }: { initial: Room }) {
  const router = useRouter();
  const [room, setRoom] = useState(initial);
  const [sheet, setSheet] = useState<SheetName | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const isOfficial = room.type === "official";
  const roomHref = `/meetings/${room.id}`;
  const durationLabel = durationOptions.find((option) => option.value === room.duration)!.label;
  const endsAt = `${endTimeLabel(room.startMinutes, room.duration)}에 끝나요 · 막차 계산에 써요`;

  /** 바꾸고 저장한 뒤 시트를 닫는다 (TODO: PATCH /api/rooms/{id}) */
  const update = (patch: Partial<Room>) => {
    const next = { ...room, ...patch };
    setRoom(next);
    saveRoom(next);
    setSheet(null);
  };

  const goBack = () => {
    // 주소로 바로 들어왔으면 돌아갈 곳이 없으니 회식방으로
    if (window.history.length > 1) router.back();
    else router.replace(roomHref);
  };

  const remove = () => {
    deleteRoom(room.id);
    router.replace("/");
  };

  const closeSheet = useCallback(() => setSheet(null), []);
  const cancelDelete = useCallback(() => setConfirmingDelete(false), []);

  return (
    <main className="min-h-dvh bg-white pb-10">
      <PageHeader onBack={goBack} title="회식 설정" />

      <section className="px-6 pt-3">
        <SettingRow label="회식 이름" value={room.name} onChange={() => setSheet("name")} />
        <SettingRow
          label="회사 주소"
          value={room.office.road}
          sub={`${room.office.dong} · ${room.office.walk}`}
          onChange={() => setSheet("office")}
          last
        />
      </section>
      <Divider />

      <section className="px-6">
        <SettingRow
          label="시작 시간"
          value={formatKoreanTime(room.startMinutes)}
          onChange={() => setSheet("time")}
        />
        <SettingRow
          label="예상 소요 시간"
          value={durationLabel}
          sub={endsAt}
          onChange={() => setSheet("duration")}
          last={!isOfficial}
        />
        {isOfficial && (
          <SettingRow
            label="1인 예산"
            value={room.budget === null ? "예산 없음" : formatWon(room.budget)}
            sub="장소 후보가 예산을 넘으면 알려드려요"
            onChange={() => setSheet("budget")}
            last
          />
        )}
      </section>

      {isOfficial && (
        <>
          <Divider />
          <div className="flex items-center gap-4 px-6 pt-[18px] pb-[15px]">
            <div className="min-w-0 flex-1">
              <p className="text-body font-bold text-gray-900">‘안 돼요’ 익명으로</p>
              <p className="text-caption text-gray-500">누가 안 된다고 했는지 숨겨요</p>
            </div>
            <Switch
              checked={room.anonymous ?? false}
              onChange={(anonymous) => update({ anonymous })}
              label="‘안 돼요’ 익명으로"
            />
          </div>
        </>
      )}
      <p className="px-6 pt-[23px] pb-5 text-caption text-gray-500">
        바꾸면 멤버 모두에게 바로 반영돼요
      </p>
      <Divider />

      <div className="px-6 pt-5">
        <button
          type="button"
          onClick={() => setConfirmingDelete(true)}
          className="h-[52px] w-full rounded-lg bg-red-light text-body font-bold text-red"
        >
          회식 삭제하기
        </button>
        <p className="mt-2 text-center text-caption text-gray-500">
          삭제하면 초대된 멤버 모두의 목록에서도 사라져요
        </p>
      </div>

      {sheet === "name" && (
        <RoomNameSheet
          initial={room.name}
          onClose={closeSheet}
          onConfirm={(name) => update({ name })}
        />
      )}
      {sheet === "office" && (
        <OfficeAddressSheet
          initial={room.office}
          onClose={closeSheet}
          onSelect={(office) => update({ office })}
        />
      )}
      {sheet === "time" && (
        <TimeWheelSheet
          startMinutes={room.startMinutes}
          duration={room.duration}
          onClose={closeSheet}
          onConfirm={(startMinutes) => update({ startMinutes })}
        />
      )}
      {sheet === "duration" && (
        <DurationSheet
          startMinutes={room.startMinutes}
          value={room.duration}
          onClose={closeSheet}
          onSelect={(duration) => update({ duration })}
        />
      )}
      {sheet === "budget" && (
        <BudgetSheet
          initial={room.budget}
          onClose={closeSheet}
          onConfirm={(budget) => update({ budget })}
        />
      )}
      {confirmingDelete && (
        <ConfirmDialog
          title="회식을 삭제할까요?"
          description="삭제하면 되돌릴 수 없고, 초대된 멤버 모두의 목록에서도 사라져요"
          confirmLabel="삭제하기"
          onCancel={cancelDelete}
          onConfirm={remove}
        />
      )}
    </main>
  );
}

/** 설정 한 줄: 이름표 · 값 · (보조 문구) + 오른쪽 "변경" 버튼 */
function SettingRow({
  label,
  value,
  sub,
  onChange,
  last,
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  onChange: () => void;
  /** 묶음의 마지막 줄이면 아래 선을 긋지 않는다 */
  last?: boolean;
}) {
  return (
    <div className={`flex items-center gap-3 py-4 ${last ? "" : "border-b border-gray-100"}`}>
      <div className="min-w-0 flex-1">
        <p className="text-label text-gray-500">{label}</p>
        <p className="mt-[3px] truncate text-heading font-bold text-gray-900">{value}</p>
        {sub && <p className="mt-0.5 truncate text-caption text-gray-500">{sub}</p>}
      </div>
      <button
        type="button"
        onClick={onChange}
        aria-label={`${label} 변경`}
        className="h-[34px] shrink-0 rounded-sm bg-surface-box px-3 text-label font-bold text-gray-700"
      >
        변경
      </button>
    </div>
  );
}

/** 묶음 사이 회색 띠 (12px) */
function Divider() {
  return <div className="h-3 bg-gray-100" />;
}
