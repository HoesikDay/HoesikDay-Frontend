"use client";

import Image from "next/image";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, type ReactNode } from "react";

import logoutIcon from "@/assets/icons/logout.svg";
import settingsIcon from "@/assets/icons/settings.svg";
import { BottomCtaBar, CtaButton } from "@/components/common/BottomCta";
import { LeaveMeetingDialog } from "@/components/common/MeetingDialogs";
import PageHeader from "@/components/common/PageHeader";
import Toast, { useToast } from "@/components/common/Toast";
import AddPlaceSheet from "@/components/create-meeting/sheets/AddPlaceSheet";
import type { Place } from "@/components/create-meeting/types";
import DietSheet from "@/components/profile/sheets/DietSheet";
import HomeSheet from "@/components/profile/sheets/HomeSheet";
import { errorMessage, isRoomNotFound } from "@/lib/api";
import { requestLeaveRoom } from "@/lib/roomApi";
import type { Profile } from "@/types/profile";

import RoomHeader from "./RoomHeader";
import {
  canAddCandidate,
  formatDateLong,
  inviteUrlOf,
  isHost,
  newPlaceCandidate,
  roomTabs,
  tabsOf,
} from "./roomLogic";
import { toggleRequired, updateMyHomeOrDiet, updateMyRoomInfo } from "./memberActions";
import { RoomGate } from "./RoomStatus";
import { forgetRoom, saveRoom } from "./roomStore";
import RoomTabs from "./RoomTabs";
import ConfirmSheet from "./sheets/ConfirmSheet";
import DateWheelSheet from "./sheets/DateWheelSheet";
import ConfirmTab from "./tabs/ConfirmTab";
import DatesTab from "./tabs/DatesTab";
import MembersTab from "./tabs/MembersTab";
import PlacesTab from "./tabs/PlacesTab";
import type { RouteDirection } from "./route/routes";
import type { Room, RoomTab, Vote } from "./types";

type SheetName = "home" | "diet" | "date" | "place" | "confirm";

/**
 * /meetings/[id] — 회식방 (Figma 06, 06B, 07, 12).
 * 서버(GET /api/rooms/{roomId})에서 불러온다. 참여하지 않았거나 나간 회식은 "없는 회식"
 * (참여 전 미리보기는 초대 링크 /invite/{code}).
 * ?tab= 으로 탭을 기억하고, 참여를 마치고 오면 ?joined=1 로 "참여했어요" 안내를 띄운다.
 * 회식을 만들 때 못 올린 후보가 있으면 ?notice=partial 로 알려 준다
 */
export default function RoomScreen() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();

  const joined = searchParams.get("joined");
  // 참여를 마치고 돌아오면(joined가 바뀌면) 서버에서 방을 새로 읽고 안내를 띄운다
  const notice =
    joined === "1"
      ? "회식에 참여했어요"
      : searchParams.get("notice") === "partial"
        ? "회식은 만들었지만 올리지 못한 후보가 있어요"
        : null;
  return (
    <RoomGate key={`${id}:${joined ?? ""}`} roomId={id}>
      {(room) => <RoomView room={room} notice={notice} />}
    </RoomGate>
  );
}

/**
 * room: roomStore에 있는 방. 바꾸면 saveRoom → 이 화면이 새 방으로 다시 그려진다.
 * notice: 들어오자마자 한 번 띄울 안내
 */
function RoomView({ room, notice }: { room: Room; notice: string | null }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const profile = room.myProfile;
  const [sheet, setSheet] = useState<SheetName | null>(null);
  const [confirmingLeave, setConfirmingLeave] = useState(false);
  const [toast, showToast] = useToast(notice);

  const tabParam = searchParams.get("tab") as RoomTab | null;
  const tab: RoomTab = tabParam && roomTabs.includes(tabParam) ? tabParam : "member";

  const host = isHost(room);
  const myName = profile.name || "나";
  const inviteUrl = inviteUrlOf(room);

  /** 방 바꾸기. 바꾸면 이 화면이 다시 그려진다 (TODO: 투표·추가·확정 API로 바꾸기, 지금은 새로고침하면 사라진다) */
  const update = (change: (current: Room) => Room) => saveRoom(change(room));

  /**
   * 멤버 탭에서 바꾸기 (서버 저장). 저장하는 동안 다른 변경은 막고,
   * 실패하면 서버 문구를 토스트로 보여 주고 값은 그대로 둔다. 성공하면 true
   */
  const [saving, setSaving] = useState(false);
  const save = async (task: () => Promise<void>) => {
    if (saving) return false;
    setSaving(true);
    try {
      await task();
      return true;
    } catch (error) {
      showToast(errorMessage(error));
      return false;
    } finally {
      setSaving(false);
    }
  };

  /** 집·못 먹는 음식. 저장되면 시트를 닫고, 실패하면 시트를 열어 둔 채 다시 시도할 수 있게 한다 */
  const saveHomeOrDiet = async (
    patch: Partial<Pick<Profile, "home" | "dislikes" | "customDislike">>,
  ) => {
    if (await save(() => updateMyHomeOrDiet(room, patch))) setSheet(null);
  };

  const changeTab = (next: RoomTab) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", next);
    // replace: 탭을 바꿔도 뒤로가기는 한 번에 방을 나가게
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  const showRoute = (to: RouteDirection) => router.push(`/meetings/${room.id}/route?to=${to}`);
  const showArea = (area: string) =>
    router.push(`/meetings/${room.id}/area?name=${encodeURIComponent(area)}`);
  const closeSheet = useCallback(() => setSheet(null), []);

  const copy = (text: string, done: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => showToast(done))
      .catch(() => showToast("복사하지 못했어요. 다시 시도해 주세요"));
  };

  const copyNotice = () => {
    const date = room.dates.find((item) => item.id === room.confirmed?.dateId);
    const place = room.places.find((item) => item.id === room.confirmed?.placeId);
    if (!date || !place) return;
    copy(
      [
        `[${room.name}] 확정됐어요`,
        `일시: ${formatDateLong(date.date, room.startMinutes)}`,
        place.place.station
          ? `장소: ${place.place.name} (${place.place.station})`
          : `장소: ${place.place.name}`,
        `회식방: ${inviteUrl}`,
      ].join("\n"),
      "공지 문구를 복사했어요",
    );
  };

  /* ── 날짜 ── */
  const voteDate = (dateId: string, vote: Vote) => {
    update((current) => ({
      ...current,
      dates: current.dates.map((date) =>
        date.id === dateId ? { ...date, votes: { ...date.votes, [current.myId]: vote } } : date,
      ),
    }));
  };
  const addDate = (date: string) => {
    update((current) => ({
      ...current,
      dates: [...current.dates, { id: `d-${Date.now()}`, date, votes: {}, addedBy: current.myId }],
    }));
    setSheet(null);
  };
  const deleteDate = (dateId: string) =>
    update((current) => ({
      ...current,
      dates: current.dates.filter((date) => date.id !== dateId),
    }));

  /* ── 장소 ── */
  const votePlace = (placeId: string) => {
    update((current) => ({
      ...current,
      places: current.places.map((candidate) => {
        if (candidate.id !== placeId) return candidate;
        const voted = candidate.voters.includes(current.myId);
        return {
          ...candidate,
          voters: voted
            ? candidate.voters.filter((id) => id !== current.myId)
            : [...candidate.voters, current.myId],
        };
      }),
    }));
  };
  const addPlace = (place: Place) => {
    update((current) => ({
      ...current,
      places: [...current.places, newPlaceCandidate(current, place)],
    }));
    setSheet(null);
  };
  const deletePlace = (placeId: string) =>
    update((current) => ({
      ...current,
      places: current.places.filter((candidate) => candidate.id !== placeId),
    }));

  /* ── 하단 버튼 (탭·역할마다 다름) ── */
  let cta: ReactNode = null;
  if (tab === "member") {
    cta = (
      <CtaButton variant="secondary" onClick={() => copy(inviteUrl, "초대 링크를 복사했어요")}>
        초대 링크 복사하기
      </CtaButton>
    );
  } else if (tab === "date" && host && !room.confirmed && room.dates.length > 0) {
    cta = (
      <CtaButton variant="secondary" onClick={() => changeTab("confirm")}>
        이 결과로 확정하러 가기
      </CtaButton>
    );
  } else if (tab === "place" && canAddCandidate(room)) {
    cta = <CtaButton onClick={() => setSheet("place")}>장소 후보 추가하기</CtaButton>;
  } else if (tab === "confirm" && host) {
    cta = room.confirmed ? (
      <CtaButton onClick={copyNotice}>공지 문구 복사하기</CtaButton>
    ) : (
      <CtaButton
        disabled={room.dates.length === 0 || room.places.length === 0}
        onClick={() => setSheet("confirm")}
      >
        확정하기
      </CtaButton>
    );
  }

  // 이미 없는 회식(ROOM_404)이면 나간 것으로 본다
  const leave = async () => {
    setConfirmingLeave(false);
    try {
      await requestLeaveRoom(Number(room.id));
    } catch (error) {
      if (!isRoomNotFound(error)) {
        showToast(errorMessage(error));
        return;
      }
    }
    forgetRoom(room.id);
    router.replace("/");
  };
  const cancelLeave = useCallback(() => setConfirmingLeave(false), []);

  // 오른쪽 위: 방장은 회식 설정, 참석자는 나가기 확인창 (방장은 나갈 수 없고 설정에서 삭제한다)
  const headerAction = host ? (
    <button
      type="button"
      onClick={() => router.push(`/meetings/${room.id}/settings`)}
      aria-label="회식 설정"
      className="flex size-10 items-center justify-center"
    >
      <Image src={settingsIcon} alt="" draggable={false} />
    </button>
  ) : (
    <button
      type="button"
      onClick={() => setConfirmingLeave(true)}
      aria-label="회식방 나가기"
      className="flex size-10 items-center justify-center"
    >
      <Image src={logoutIcon} alt="" draggable={false} />
    </button>
  );

  return (
    <main className={`min-h-dvh bg-white ${cta ? "pb-[130px]" : "pb-10"}`}>
      <PageHeader onBack={() => router.push("/")} title={room.name} action={headerAction} />
      {/* 막차 보기 → 가는 길(집에 가기) */}
      <RoomHeader room={room} onShowLastTrain={() => showRoute("home")} />

      <RoomTabs
        tabs={tabsOf(room)}
        value={tab}
        onChange={changeTab}
        confirmed={Boolean(room.confirmed)}
      />

      {tab === "member" && (
        <MembersTab
          room={room}
          profile={profile}
          inviteUrl={inviteUrl}
          onCopyInvite={() => copy(inviteUrl, "초대 링크를 복사했어요")}
          onToggleRequired={(memberId) => save(() => toggleRequired(room, memberId))}
          onToggleAttending={(attending) => save(() => updateMyRoomInfo(room, { attending }))}
          onToggleDrinks={(drinks) => save(() => updateMyRoomInfo(room, { drinks }))}
          onEditHome={() => setSheet("home")}
          onEditDiet={() => setSheet("diet")}
        />
      )}
      {tab === "date" && (
        <DatesTab
          room={room}
          myName={myName}
          onOpenAdd={() => setSheet("date")}
          onVote={voteDate}
          onDelete={deleteDate}
        />
      )}
      {tab === "place" && (
        <PlacesTab
          room={room}
          myName={myName}
          onVote={votePlace}
          onDelete={deletePlace}
          onShowArea={showArea}
        />
      )}
      {tab === "confirm" && (
        <ConfirmTab
          room={room}
          onCancelConfirm={() =>
            update((current) => ({ ...current, confirmed: null, confirmedInfo: null }))
          }
          home={profile.home}
          onShowRoute={showRoute}
        />
      )}
      {cta && <BottomCtaBar>{cta}</BottomCtaBar>}
      <Toast message={toast} />

      {sheet === "home" && (
        <HomeSheet
          initial={profile.home}
          onClose={closeSheet}
          onConfirm={(home) => saveHomeOrDiet({ home })}
        />
      )}
      {sheet === "diet" && (
        <DietSheet
          initial={{ dislikes: profile.dislikes, customDislike: profile.customDislike }}
          onClose={closeSheet}
          onConfirm={(diet) => saveHomeOrDiet(diet)}
        />
      )}
      {sheet === "date" && (
        <DateWheelSheet
          existing={room.dates.map((date) => date.date)}
          onClose={closeSheet}
          onAdd={addDate}
        />
      )}
      {sheet === "place" && (
        <AddPlaceSheet
          officeAddressKey={room.office.addressKey}
          added={room.places.map((candidate) => candidate.place)}
          onClose={closeSheet}
          onAdd={addPlace}
        />
      )}
      {sheet === "confirm" && (
        <ConfirmSheet
          room={room}
          onClose={closeSheet}
          onConfirm={(dateId, placeId) => {
            update((current) => {
              const date = current.dates.find((item) => item.id === dateId);
              const place = current.places.find((item) => item.id === placeId);
              return {
                ...current,
                confirmed: { dateId, placeId },
                confirmedInfo:
                  date && place ? { date: date.date, placeName: place.place.name } : null,
              };
            });
            setSheet(null);
            showToast("확정했어요! 멤버들에게 알렸어요");
          }}
        />
      )}
      {confirmingLeave && <LeaveMeetingDialog onCancel={cancelLeave} onConfirm={leave} />}
    </main>
  );
}
