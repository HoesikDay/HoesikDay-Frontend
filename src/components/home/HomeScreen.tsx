"use client";

import Link from "next/link";
import { useCallback, useState, useSyncExternalStore } from "react";

import { BottomCtaBar, ctaButtonClass } from "@/components/common/BottomCta";
import { DeleteMeetingDialog, LeaveMeetingDialog } from "@/components/common/MeetingDialogs";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import type { MeetingFilter, MeetingSummary } from "@/types/meeting";

import CheersPanel, { CHEERS_PANEL_HEIGHT } from "./CheersPanel";
import { cheers, pickNextCheer } from "./cheers";
import HomeHeader from "./HomeHeader";
import IntroSection from "./IntroSection";
import MeetingList from "./MeetingList";
import { mockMeetings } from "./mockMeetings";
import { REMOVE_ANIMATION_MS } from "./SwipeableRow";

const filterTabs: { value: MeetingFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "created", label: "내가 만든" },
  { value: "invited", label: "초대 받은" },
];

const subscribeNothing = () => () => {};

/** 확인용: /?demo=new 로 들어오면 회식이 없는 새 사용자 화면 */
function useIsNewUserDemo() {
  return useSyncExternalStore(
    subscribeNothing,
    () => new URLSearchParams(window.location.search).get("demo") === "new",
    () => false, // 서버에서는 기본 화면
  );
}

export default function HomeScreen() {
  const isNewUserDemo = useIsNewUserDemo();
  // TODO: API가 생기면 서버에서 받은 목록으로 교체
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const meetings = (isNewUserDemo ? [] : mockMeetings).filter(
    (meeting) => !removedIds.includes(meeting.id),
  );
  const [filter, setFilter] = useState<MeetingFilter>("all");
  const [openRowId, setOpenRowId] = useState<string | null>(null);
  const [cheer, setCheer] = useState(cheers[0]);

  const { distance, isDragging } = usePullToRefresh({
    threshold: 120,
    maxDistance: CHEERS_PANEL_HEIGHT + 30,
    // 당길 때마다 다른 건배사
    onPullStart: () => setCheer(pickNextCheer),
    // TODO: API가 생기면 여기서 회식 목록을 다시 불러오기
    onRefresh: () => {},
  });

  // 참여 중인 회식이 하나도 없으면 새 사용자로 보고 서비스 소개를 보여준다
  const showIntro = meetings.length === 0;

  const visibleMeetings = meetings.filter((meeting) => {
    if (filter === "created") return meeting.role === "host";
    if (filter === "invited") return meeting.role === "guest";
    return true;
  });

  // 완료 회식을 밀어서 정리: 바로 지우지 않고 확인창부터 (Figma 11-07 삭제 / 11-08 나가기)
  const [confirming, setConfirming] = useState<MeetingSummary | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const cancelRemove = useCallback(() => setConfirming(null), []);

  // TODO: 방장 삭제 / 참석자 나가기 API 연결 (지금은 목록에서만 뺀다)
  const removeMeeting = () => {
    if (!confirming) return;
    const { id } = confirming;
    setConfirming(null);
    // 줄이 왼쪽으로 밀려나가는 애니메이션이 끝난 뒤 목록에서 뺀다
    setRemovingId(id);
    window.setTimeout(() => {
      setRemovedIds((current) => [...current, id]);
      setRemovingId(null);
      setOpenRowId(null);
    }, REMOVE_ANIMATION_MS);
  };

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

          <MeetingList
            meetings={visibleMeetings}
            filter={filter}
            openRowId={openRowId}
            onOpenRowChange={setOpenRowId}
            onRemove={setConfirming}
            removingId={removingId}
          />
        </section>
      </div>

      <BottomCtaBar>
        <Link href="/meetings/new" className={ctaButtonClass()}>
          새 회식 만들기
        </Link>
      </BottomCtaBar>

      {confirming?.role === "host" && (
        <DeleteMeetingDialog onCancel={cancelRemove} onConfirm={removeMeeting} />
      )}
      {confirming && confirming.role !== "host" && (
        <LeaveMeetingDialog onCancel={cancelRemove} onConfirm={removeMeeting} />
      )}
    </main>
  );
}
