"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";

import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import type { MeetingFilter, MeetingSummary } from "@/types/meeting";

import CheersPanel, { CHEERS_PANEL_HEIGHT } from "./CheersPanel";
import { cheers, pickNextCheer } from "./cheers";
import HomeHeader from "./HomeHeader";
import IntroSection from "./IntroSection";
import MeetingList from "./MeetingList";
import { mockMeetings } from "./mockMeetings";

const filterTabs: { value: MeetingFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "created", label: "내가 만든" },
  { value: "invited", label: "초대받은" },
];

export default function HomeScreen() {
  // 확인용: /?demo=new 로 들어오면 회식이 없는 새 사용자 화면
  const searchParams = useSearchParams();
  const [meetings, setMeetings] = useState<MeetingSummary[]>(() =>
    searchParams.get("demo") === "new" ? [] : mockMeetings,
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

  // TODO: 방장 삭제 / 참석자 나가기 API 연결 (지금은 목록에서만 뺀다)
  const removeMeeting = useCallback((target: MeetingSummary) => {
    setMeetings((current) => current.filter((meeting) => meeting.id !== target.id));
    setOpenRowId(null);
  }, []);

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
          홈 내용 바로 위에 붙어 같이 내려오는 그라데이션 (투명 → 흰색).
          건배사 영역과 홈 화면 사이 경계선을 부드럽게 이어 준다.
          평소에는 화면 위쪽 바깥에 있어서 보이지 않는다.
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
            onRemove={removeMeeting}
          />
        </section>
      </div>

      {/* 화면 아래 고정 버튼. 위쪽은 투명 → 흰색 그라데이션으로 목록이 자연스럽게 가려진다 */}
      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-app bg-linear-to-b from-white/0 to-white to-28% px-5 pt-4 pb-[calc(12px+env(safe-area-inset-bottom))]">
        {/* TODO: 회식 만들기 화면(03-01)이 생기면 연결 */}
        <button
          type="button"
          className="h-14 w-full rounded-xl bg-primary text-heading font-bold text-white shadow-cta"
        >
          새 회식 만들기
        </button>
      </div>
    </main>
  );
}
