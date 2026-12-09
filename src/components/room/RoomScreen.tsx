"use client";

import Image from "next/image";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useSyncExternalStore, type ReactNode } from "react";

import logoutIcon from "@/assets/icons/logout.svg";
import settingsIcon from "@/assets/icons/settings.svg";
import { BottomCtaBar, CtaButton } from "@/components/common/BottomCta";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import PageHeader from "@/components/common/PageHeader";
import Toast, { useToast } from "@/components/common/Toast";
import AddPlaceSheet from "@/components/create-meeting/sheets/AddPlaceSheet";
import type { Place } from "@/components/create-meeting/types";
import { emptyProfile, loadProfile, saveProfile } from "@/components/profile/profileStorage";
import DietSheet from "@/components/profile/sheets/DietSheet";
import HomeSheet from "@/components/profile/sheets/HomeSheet";
import { useIsClient } from "@/hooks/useIsClient";
import type { Profile } from "@/types/profile";

import LockedPreview from "./LockedPreview";
import RoomHeader from "./RoomHeader";
import { formatDateLong, isHost, canAddCandidate, roomTabs, tabsOf } from "./roomLogic";
import { RoomLoading, RoomNotFound } from "./RoomStatus";
import { findRoom, getRoomSnapshot, leaveRoom, saveRoom, subscribeRooms } from "./roomStore";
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
 * /meetings/[id] — 회식방 (Figma 05-01, 06, 06B, 07, 12).
 * 회식방 데이터와 내 정보는 브라우저 저장소에 있어서, 브라우저에서 그릴 때까지 "불러오는 중"을 보여준다.
 * ?tab= 으로 탭을 기억하고, 참여를 마치고 오면 ?joined=1 로 "참여했어요" 안내를 띄운다
 */
export default function RoomScreen() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const isClient = useIsClient();
  if (!isClient) return <RoomLoading />;

  const joined = searchParams.get("joined");
  // 참여를 마치고 돌아오면(joined가 바뀌면) 저장소에서 방을 새로 읽는다
  return <RoomLoader key={`${id}:${joined ?? ""}`} roomId={id} justJoined={joined === "1"} />;
}

function RoomLoader({ roomId, justJoined }: { roomId: string; justJoined: boolean }) {
  const [initial] = useState(() => findRoom(roomId));
  if (!initial) return <RoomNotFound />;
  return <RoomView initial={initial} justJoined={justJoined} />;
}

function RoomView({ initial, justJoined }: { initial: Room; justJoined: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // 방 데이터는 roomStore를 구독해서 읽는다. 회식 설정에서 이름·시간을 바꾸고 돌아와도 바로 반영된다
  const room =
    useSyncExternalStore(
      subscribeRooms,
      () => getRoomSnapshot(initial.id),
      () => null,
    ) ?? initial;
  const [profile, setProfile] = useState<Profile>(() => loadProfile() ?? emptyProfile);
  const [sheet, setSheet] = useState<SheetName | null>(null);
  const [confirmingLeave, setConfirmingLeave] = useState(false);
  const [toast, showToast] = useToast(justJoined ? "회식에 참여했어요" : null);

  const tabParam = searchParams.get("tab") as RoomTab | null;
  const tab: RoomTab = tabParam && roomTabs.includes(tabParam) ? tabParam : "member";

  // 아직 참여 전이면 나는 멤버 수에 넣지 않는다 (Figma 05-01)
  const headerRoom: Room = room.joined
    ? room
    : { ...room, members: room.members.filter((member) => member.id !== room.myId) };
  const host = isHost(room);
  const myName = profile.name || "나";
  const hostName = room.members.find((member) => member.id === room.hostId)?.name ?? "방장";
  const inviteUrl = `${window.location.origin}/meetings/${room.id}`;

  /** 방 바꾸기 + 저장. 저장하면 구독 중인 이 화면이 다시 그려진다 (TODO: 투표·추가·확정 API로 바꾸기) */
  const update = (change: (current: Room) => Room) => saveRoom(change(room));

  const updateProfile = (patch: Partial<Profile>) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    saveProfile(next);
    setSheet(null);
  };

  const changeTab = (next: RoomTab) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", next);
    // replace: 탭을 바꿔도 뒤로가기는 한 번에 방을 나가게
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  const goJoin = () => router.push(`/meetings/${room.id}/join`);
  const showRoute = (to: RouteDirection) => router.push(`/meetings/${room.id}/route?to=${to}`);
  const comingSoon = () => showToast("준비 중인 화면이에요");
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
        `장소: ${place.place.name} (${place.place.station})`,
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
    update((current) => {
      const index = current.places.length;
      return {
        ...current,
        places: [
          ...current.places,
          {
            id: `pc-${Date.now()}`,
            place,
            price: null,
            // TODO: 이동 시간·택시비는 길찾기 API로 계산. 지금은 그럴듯한 숫자
            fromOffice: 10 + index * 7,
            myHome: 25 + index * 6,
            avgHome: 50 + index * 3,
            maxHome: 85 + index * 5,
            taxi: 9000 + index * 2500,
            voters: [],
            addedBy: current.myId,
          },
        ],
      };
    });
    setSheet(null);
  };
  const deletePlace = (placeId: string) =>
    update((current) => ({
      ...current,
      places: current.places.filter((candidate) => candidate.id !== placeId),
    }));

  /* ── 하단 버튼 (탭·역할마다 다름) ── */
  let cta: ReactNode = null;
  if (!room.joined) {
    cta = <CtaButton onClick={goJoin}>회식 참여하기</CtaButton>;
  } else if (tab === "member") {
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

  const leave = () => {
    leaveRoom(room.id);
    router.replace("/");
  };
  const cancelLeave = useCallback(() => setConfirmingLeave(false), []);

  // 오른쪽 위: 방장은 회식 설정, 참석자는 나가기 확인창 (방장은 나갈 수 없고 설정에서 삭제한다)
  const headerAction = !room.joined ? undefined : host ? (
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
      {/* 막차 보기 → 가는 길(집에 가기). TODO: 동네 가게는 다음 이슈(Figma 08) */}
      <RoomHeader
        room={headerRoom}
        hostName={hostName}
        onShowLastTrain={room.joined ? () => showRoute("home") : undefined}
      />

      {/* 참여 전에는 탭·멤버·투표를 보여주지 않는다. 회식 이름·시간·(확정된) 장소까지만 */}
      {!room.joined && <LockedPreview type={room.type} />}
      {room.joined && (
        <>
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
              onToggleRequired={(memberId) =>
                update((current) => ({
                  ...current,
                  members: current.members.map((member) =>
                    member.id === memberId ? { ...member, required: !member.required } : member,
                  ),
                }))
              }
              onToggleAttending={(attending) =>
                update((current) => ({
                  ...current,
                  members: current.members.map((member) =>
                    member.id === current.myId ? { ...member, attending } : member,
                  ),
                }))
              }
              onToggleDrinks={(drinks) => updateProfile({ drinks })}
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
              onShowArea={comingSoon}
            />
          )}
          {tab === "confirm" && (
            <ConfirmTab
              room={room}
              onCancelConfirm={() => update((current) => ({ ...current, confirmed: null }))}
              home={profile.home}
              onShowRoute={showRoute}
            />
          )}
        </>
      )}
      {cta && <BottomCtaBar>{cta}</BottomCtaBar>}
      <Toast message={toast} />

      {sheet === "home" && (
        <HomeSheet
          initial={profile.home}
          onClose={closeSheet}
          onConfirm={(home) => updateProfile({ home })}
        />
      )}
      {sheet === "diet" && (
        <DietSheet
          initial={{ dislikes: profile.dislikes, customDislike: profile.customDislike }}
          onClose={closeSheet}
          onConfirm={(diet) => updateProfile(diet)}
        />
      )}
      {sheet === "date" && (
        <DateWheelSheet
          existing={room.dates.map((date) => date.date)}
          onClose={closeSheet}
          onAdd={addDate}
        />
      )}
      {sheet === "place" && <AddPlaceSheet onClose={closeSheet} onAdd={addPlace} />}
      {sheet === "confirm" && (
        <ConfirmSheet
          room={room}
          onClose={closeSheet}
          onConfirm={(dateId, placeId) => {
            update((current) => ({ ...current, confirmed: { dateId, placeId } }));
            setSheet(null);
            showToast("확정했어요! 멤버들에게 알렸어요");
          }}
        />
      )}
      {confirmingLeave && (
        <ConfirmDialog
          title="회식방에서 나갈까요?"
          description={
            <>
              나가면 투표와 내 정보가 이 회식에서 사라져요.
              <br />
              링크로 다시 들어올 수 있어요
            </>
          }
          confirmLabel="나가기"
          onCancel={cancelLeave}
          onConfirm={leave}
        />
      )}
    </main>
  );
}
