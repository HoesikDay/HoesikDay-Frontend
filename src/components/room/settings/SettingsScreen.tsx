"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import { DeleteMeetingDialog } from "@/components/common/MeetingDialogs";
import PageHeader from "@/components/common/PageHeader";
import Switch from "@/components/common/Switch";
import Toast, { useToast } from "@/components/common/Toast";
import TimeWheelSheet from "@/components/create-meeting/sheets/TimeWheelSheet";
import {
  durationOptions,
  endTimeLabel,
  formatKoreanTime,
} from "@/components/create-meeting/format";
import { errorMessage, isRoomNotFound } from "@/lib/api";
import { getInvitePreview, requestDeleteRoom } from "@/lib/roomApi";
import { addressDetail, type Address } from "@/types/location";

import { formatWon, isHost } from "../roomLogic";
import { RoomGate, RoomLoading } from "../RoomStatus";
import { forgetRoom } from "../roomStore";
import type { Room } from "../types";
import BudgetSheet from "./sheets/BudgetSheet";
import DurationSheet from "./sheets/DurationSheet";
import OfficeAddressSheet from "./sheets/OfficeAddressSheet";
import RoomNameSheet from "./sheets/RoomNameSheet";
import { updateRoomSettings, type RoomSettingsChange } from "./settingsActions";

type SheetName = "name" | "office" | "time" | "duration" | "budget";

/** 회식 회사 (설정 화면에 보여 줄 값) */
interface RoomOffice {
  roadAddress: string;
  /** 예전 데이터면 null */
  addressKey: string | null;
  /** 주소 아래 작은 줄 */
  detail: string;
}

/**
 * 회식 회사 불러오기. 회식 상세에는 "내" 출발 회사만 있고 회식 회사가 없어서,
 * 초대 미리보기(GET /api/rooms/invite/{code})의 방장 회사(= 회식 회사)를 쓴다.
 * 못 받으면 내 출발 회사를 보여 준다 (보통 같다). 받기 전에는 null
 */
function useRoomOffice(room: Room) {
  const [office, setOffice] = useState<RoomOffice | null>(null);
  useEffect(() => {
    let ignore = false;
    getInvitePreview(room.code).then(
      (preview) =>
        !ignore &&
        setOffice({
          roadAddress: preview.hostOfficeRoadAddress,
          addressKey: preview.hostOfficeAddressKey,
          detail: preview.hostOfficeArea,
        }),
      () =>
        !ignore &&
        setOffice({
          roadAddress: room.office.roadAddress,
          addressKey: room.office.addressKey || null,
          detail: addressDetail(room.office),
        }),
    );
    return () => {
      ignore = true;
    };
    // 처음 한 번만 받는다. 바꾸면 고른 주소로 바로 바꿔 넣는다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.code]);
  return [office, setOffice] as const;
}

/**
 * /meetings/[id]/settings — 회식 설정 (Figma 11-01 공식, 11-09 번개). 방장만 들어온다.
 * 줄마다 "변경"을 누르면 시트가 열리고, 바꾸면 바로 서버에 저장된다 (PATCH /api/rooms/{roomId}).
 * 번개 회식은 1인 예산과 "안 돼요" 익명이 없다.
 * 회사 주소는 회식 회사다: "회사에서 N분"·추천 동네·가게 검색 순서의 기준 (멤버 각자의 출발 회사는 그대로)
 */
export default function SettingsScreen() {
  const { id } = useParams<{ id: string }>();
  return (
    <RoomGate key={id} roomId={id}>
      {(room) => (isHost(room) ? <SettingsView room={room} /> : <BackToRoom roomId={room.id} />)}
    </RoomGate>
  );
}

/** 방장이 아니면(주소로 직접 들어온 경우) 회식방으로 돌려보낸다 */
function BackToRoom({ roomId }: { roomId: string }) {
  const router = useRouter();
  useEffect(() => {
    router.replace(`/meetings/${roomId}`);
  }, [router, roomId]);
  return <RoomLoading />;
}

function SettingsView({ room }: { room: Room }) {
  const router = useRouter();
  const [sheet, setSheet] = useState<SheetName | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [toast, showToast] = useToast();
  const [office, setOffice] = useRoomOffice(room);

  const isOfficial = room.type === "official";
  const roomHref = `/meetings/${room.id}`;
  const durationLabel = durationOptions.find((option) => option.value === room.duration)!.label;
  const endsAt = `${endTimeLabel(room.startMinutes, room.duration)}에 끝나요 · 막차 계산에 써요`;

  /**
   * 서버에 저장하고 시트를 닫는다. 회식방 화면에도 바로 반영된다.
   * 저장하는 동안 다른 변경은 막고, 실패하면 서버 문구를 토스트로 보여 주고 시트는 열어 둔다
   */
  const [saving, setSaving] = useState(false);
  const update = async (change: RoomSettingsChange) => {
    if (saving) return false;
    setSaving(true);
    try {
      await updateRoomSettings(room, change);
      setSheet(null);
      return true;
    } catch (error) {
      showToast(errorMessage(error));
      return false;
    } finally {
      setSaving(false);
    }
  };

  /** 회식 회사는 상세 응답에 없어서, 저장되면 고른 주소로 화면 값을 바꾼다 */
  const updateOffice = async (address: Address) => {
    if (await update({ office: address })) {
      setOffice({
        roadAddress: address.roadAddress,
        addressKey: address.addressKey,
        detail: addressDetail(address),
      });
    }
  };

  const goBack = () => {
    // 주소로 바로 들어왔으면 돌아갈 곳이 없으니 회식방으로
    if (window.history.length > 1) router.back();
    else router.replace(roomHref);
  };

  // 이미 없는 회식(ROOM_404)이면 삭제된 것으로 본다
  const remove = async () => {
    setConfirmingDelete(false);
    try {
      await requestDeleteRoom(Number(room.id));
    } catch (error) {
      if (!isRoomNotFound(error)) {
        showToast(errorMessage(error));
        return;
      }
    }
    forgetRoom(room.id);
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
          value={office?.roadAddress ?? "불러오는 중"}
          sub={office?.detail}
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
          currentKey={office?.addressKey ?? null}
          onClose={closeSheet}
          onSelect={updateOffice}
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
      {confirmingDelete && <DeleteMeetingDialog onCancel={cancelDelete} onConfirm={remove} />}
      <Toast message={toast} />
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
