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
import type { Address } from "@/types/location";
import type { Profile } from "@/types/profile";

import RoomHeader from "./RoomHeader";
import { formatDateLong, inviteUrlOf, isHost, roomTabs, tabsOf } from "./roomLogic";
import { cancelConfirm, confirm } from "./confirmActions";
import { addDate, deleteDate, voteDate } from "./dateActions";
import { toggleRequired, updateMyHomeOrDiet, updateMyRoomInfo } from "./memberActions";
import { addPlace, deletePlace, votePlace } from "./placeActions";
import { RoomGate } from "./RoomStatus";
import { forgetRoom } from "./roomStore";
import RoomTabs from "./RoomTabs";
import OfficeAddressSheet from "./settings/sheets/OfficeAddressSheet";
import ConfirmSheet from "./sheets/ConfirmSheet";
import DateWheelSheet from "./sheets/DateWheelSheet";
import ConfirmTab from "./tabs/ConfirmTab";
import DatesTab from "./tabs/DatesTab";
import MembersTab from "./tabs/MembersTab";
import PlacesTab from "./tabs/PlacesTab";
import { routeDirectionNow, type RouteDirection } from "./route/routes";
import type { AreaRecommendation, Room, RoomTab, Vote } from "./types";

type SheetName = "home" | "office" | "diet" | "date" | "place" | "confirm";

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
  // ?tab= 이 없으면: 확정된 회식은 확정 탭, 아니면 멤버 탭으로 연다
  const tab: RoomTab =
    tabParam && roomTabs.includes(tabParam) ? tabParam : room.confirmed ? "confirm" : "member";

  const host = isHost(room);
  const myName = profile.name || "나";
  const inviteUrl = inviteUrlOf(room);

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

  /** 이 회식에서 출발하는 회사. 저장되면 시트를 닫고, 실패하면 열어 둔 채 다시 고를 수 있게 한다 */
  const saveOffice = async (office: Address) => {
    const body = { officeRoadAddress: office.roadAddress, officeAddressKey: office.addressKey };
    if (await save(() => updateMyRoomInfo(room, body))) {
      setSheet(null);
      showToast("출발 회사를 바꿨어요");
    }
  };

  const changeTab = (next: RoomTab) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", next);
    // replace: 탭을 바꿔도 뒤로가기는 한 번에 방을 나가게
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  const showRoute = (to: RouteDirection) => router.push(`/meetings/${room.id}/route?to=${to}`);
  // 역 이름도 같이 넘겨서 동네 가게 화면이 응답을 기다리지 않고 제목을 그린다
  const showArea = (area: AreaRecommendation) =>
    router.push(
      `/meetings/${room.id}/area?station=${area.stationId}&name=${encodeURIComponent(area.name)}`,
    );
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

  /* ── 날짜 (서버 저장) ── */
  const onVoteDate = (dateId: string, vote: Vote) => save(() => voteDate(room, dateId, vote));
  const onDeleteDate = (dateId: string) => save(() => deleteDate(room, dateId));
  /** 저장되면 시트를 닫고, 실패하면 열어 둔 채 알려 준다 */
  const onAddDate = async (date: string) => {
    if (await save(() => addDate(room, date))) setSheet(null);
  };

  /* ── 장소 (서버 저장) ── */
  const onVotePlace = (placeId: string) => save(() => votePlace(room, placeId));
  const onDeletePlace = (placeId: string) => save(() => deletePlace(room, placeId));
  /** 저장되면 시트를 닫고, 실패하면 열어 둔 채 알려 준다 (이미 후보인 가게 등) */
  const onAddPlace = async (place: Place) => {
    if (await save(() => addPlace(room, place))) setSheet(null);
  };

  /* ── 확정 (방장, 서버 저장) ── */
  /** 저장되면 시트를 닫고 알린다. 실패하면 열어 둔 채 알려 준다 (지난 날짜 등) */
  const onConfirm = async (dateId: string, placeId: string) => {
    if (await save(() => confirm(room, dateId, placeId))) {
      setSheet(null);
      showToast("확정했어요! 멤버들에게 알렸어요");
    }
  };
  const onCancelConfirm = async () => {
    if (await save(() => cancelConfirm(room))) showToast("확정을 취소했어요");
  };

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
  } else if (tab === "place" && room.placeRules.canAdd) {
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
      {/* 가는 길: 회식 시작 전이면 식당 가는 길, 시작한 뒤면 집에 가는 길부터 연다. 지난 회식은 버튼을 숨긴다 */}
      <RoomHeader
        room={room}
        onShowRoute={room.done ? undefined : () => showRoute(routeDirectionNow(room))}
      />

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
          onEditOffice={() => setSheet("office")}
          onEditDiet={() => setSheet("diet")}
        />
      )}
      {tab === "date" && (
        <DatesTab
          room={room}
          myName={myName}
          onOpenAdd={() => setSheet("date")}
          onVote={onVoteDate}
          onDelete={onDeleteDate}
        />
      )}
      {tab === "place" && (
        <PlacesTab
          room={room}
          myName={myName}
          onVote={onVotePlace}
          onDelete={onDeletePlace}
          onShowArea={showArea}
        />
      )}
      {tab === "confirm" && (
        <ConfirmTab
          room={room}
          onCancelConfirm={onCancelConfirm}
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
      {sheet === "office" && (
        <OfficeAddressSheet
          title="출발 회사"
          currentKey={room.office.addressKey || null}
          onClose={closeSheet}
          onSelect={saveOffice}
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
          onAdd={onAddDate}
        />
      )}
      {sheet === "place" && (
        <AddPlaceSheet
          officeAddressKey={room.office.addressKey}
          added={room.places.map((candidate) => candidate.place)}
          onClose={closeSheet}
          onAdd={onAddPlace}
        />
      )}
      {sheet === "confirm" && (
        <ConfirmSheet room={room} onClose={closeSheet} onConfirm={onConfirm} />
      )}
      {confirmingLeave && <LeaveMeetingDialog onCancel={cancelLeave} onConfirm={leave} />}
    </main>
  );
}
