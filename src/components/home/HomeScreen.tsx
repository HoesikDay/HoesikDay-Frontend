"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { LoadingScreen } from "@/components/common/LoadingCharacter";
import { BottomCtaBar, ctaButtonClass } from "@/components/common/BottomCta";
import { DeleteMeetingDialog, LeaveMeetingDialog } from "@/components/common/MeetingDialogs";
import Toast, { useToast } from "@/components/common/Toast";
import { useOnboardingSeen } from "@/components/onboarding/onboardingSeen";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { errorMessage, isRoomNotFound } from "@/lib/api";
import { requestDeleteRoom, requestLeaveRoom } from "@/lib/roomApi";
import type { MeetingFilter, MeetingSummary } from "@/types/meeting";

import CheersPanel, { CHEERS_PANEL_HEIGHT } from "./CheersPanel";
import { cheers, pickNextCheer } from "./cheers";
import HomeHeader from "./HomeHeader";
import IntroSection from "./IntroSection";
import MeetingList from "./MeetingList";
import { useMyMeetings } from "./myRooms";
import { REMOVE_ANIMATION_MS } from "./SwipeableRow";

const filterTabs: { value: MeetingFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "created", label: "내가 만든" },
  { value: "invited", label: "초대 받은" },
];

export default function HomeScreen() {
  const router = useRouter();
  const { state, reload, removeLocal } = useMyMeetings();
  const meetings = state.status === "ready" ? state.meetings : [];
  const [toast, showToast] = useToast();
  const [filter, setFilter] = useState<MeetingFilter>("all");
  const [openRowId, setOpenRowId] = useState<string | null>(null);
  const [cheer, setCheer] = useState(cheers[0]);

  const { distance, isDragging } = usePullToRefresh({
    threshold: 120,
    maxDistance: CHEERS_PANEL_HEIGHT + 30,
    // 당길 때마다 다른 건배사
    onPullStart: () => setCheer(pickNextCheer),
    onRefresh: reload,
  });

  // 참여 중인 회식이 하나도 없으면 새 사용자로 보고 서비스 소개를 보여준다 (불러오는 중에는 아직 모른다)
  const showIntro = state.status === "ready" && meetings.length === 0;

  const visibleMeetings = meetings.filter((meeting) => {
    if (filter === "created") return meeting.role === "host";
    if (filter === "invited") return meeting.role === "guest";
    return true;
  });

  // 완료 회식을 밀어서 정리: 바로 지우지 않고 확인창부터 (Figma 11-07 삭제 / 11-08 나가기)
  const [confirming, setConfirming] = useState<MeetingSummary | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const cancelRemove = useCallback(() => setConfirming(null), []);

  // 방장은 삭제, 참석자는 나가기. 서버에서 성공해야 목록에서 뺀다
  const removeMeeting = async () => {
    if (!confirming) return;
    const { id, role } = confirming;
    setConfirming(null);
    try {
      await (role === "host" ? requestDeleteRoom : requestLeaveRoom)(Number(id));
    } catch (error) {
      // 이미 삭제됐거나 나간 회식(ROOM_404)이면 목록에서 빼기만 한다
      if (!isRoomNotFound(error)) {
        showToast(errorMessage(error));
        return;
      }
    }
    // 줄이 왼쪽으로 밀려나가는 애니메이션이 끝난 뒤 목록에서 뺀다
    setRemovingId(id);
    window.setTimeout(() => {
      removeLocal(id);
      setRemovingId(null);
      setOpenRowId(null);
    }, REMOVE_ANIMATION_MS);
  };

  // 서비스에 새로 들어왔으면(이번 방문에 온보딩을 안 봤으면) 온보딩부터 보여 준다
  const onboardingSeen = useOnboardingSeen();
  useEffect(() => {
    if (onboardingSeen === false) router.replace("/onboarding");
  }, [onboardingSeen, router]);
  // 확인 전이거나 온보딩으로 가는 중에는 홈을 그리지 않는다 (홈이 잠깐 비쳤다 사라지지 않게)
  if (!onboardingSeen) return null;

  // 처음 들어올 때(또는 실패 뒤 다시 시도) 화면 전체 로딩. 당겨서 새로고침할 때는 목록을 그대로 둔다
  if (state.status === "loading") {
    return <LoadingScreen title="회식 불러오는 중" description="참여 중인 회식을 모으고 있어요" />;
  }

  return (
    <main className={`relative min-h-dvh overflow-clip ${isDragging ? "select-none" : ""}`}>
      <CheersPanel cheer={cheer} visible={distance > 0} />

      {/* 홈 내용 전체. 당기면 이 덩어리가 아래로 내려가며 뒤의 건배사가 보인다 */}
      <div
        className="relative z-10 min-h-dvh bg-white pb-[130px]"
        style={{
          transform: distance > 0 ? `translateY(${distance}px)` : undefined,
          transition: isDragging ? "none" : "transform 0.4s var(--ease-standard)",
        }}
      >
        {/*
          건배사 영역과 홈 화면 사이 그라데이션.
        */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-full h-12 bg-linear-to-b from-white/0 to-white"
        />
        <HomeHeader />
        {showIntro && <IntroSection />}

        <section className={showIntro ? "pt-6" : "pt-2"}>
          <h2 className="px-6 text-title2 text-gray-900">내 회식</h2>

          <div className="mt-2.5 flex gap-1.5 px-6" role="group" aria-label="회식 필터">
            {filterTabs.map((tab) => {
              const isActive = tab.value === filter;
              return (
                <button
                  key={tab.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setFilter(tab.value)}
                  className={`h-[34px] rounded-pill px-[13px] text-label font-bold transition-colors ${
                    isActive ? "bg-gray-900 text-white" : "bg-surface-box text-gray-600"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {state.status === "error" && (
            <div className="mt-[54px] flex flex-col items-center px-6 text-center" role="alert">
              <p className="text-heading font-bold text-gray-800">회식을 불러오지 못했어요</p>
              <p className="mt-2 text-sub text-gray-500">{state.message}</p>
              <button
                type="button"
                onClick={reload}
                className="mt-5 flex h-[38px] items-center rounded-md bg-primary-50 px-4 text-label font-bold text-primary-dark"
              >
                다시 시도
              </button>
            </div>
          )}
          {state.status === "ready" && (
            <MeetingList
              meetings={visibleMeetings}
              filter={filter}
              openRowId={openRowId}
              onOpenRowChange={setOpenRowId}
              onRemove={setConfirming}
              removingId={removingId}
            />
          )}
        </section>
      </div>

      <BottomCtaBar>
        <Link href="/meetings/new" className={ctaButtonClass()}>
          새 회식 만들기
        </Link>
      </BottomCtaBar>

      <Toast message={toast} />
      {confirming?.role === "host" && (
        <DeleteMeetingDialog onCancel={cancelRemove} onConfirm={removeMeeting} />
      )}
      {confirming && confirming.role !== "host" && (
        <LeaveMeetingDialog onCancel={cancelRemove} onConfirm={removeMeeting} />
      )}
    </main>
  );
}
