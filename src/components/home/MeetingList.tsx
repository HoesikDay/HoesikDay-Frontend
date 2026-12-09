"use client";

import Image from "next/image";

import emptyCheers from "@/assets/images/home/empty-cheers.png";
import type { MeetingFilter, MeetingStatus, MeetingSummary } from "@/types/meeting";

import MeetingCard from "./MeetingCard";
import SwipeableRow from "./SwipeableRow";

/** 목록에 보여주는 순서대로 */
const sections: { status: MeetingStatus; title: string }[] = [
  { status: "ongoing", title: "진행 중" },
  { status: "confirmed", title: "확정" },
  { status: "done", title: "완료" },
];

/** 필터별 빈 화면 문구 (Figma 02-04 / 02-10 / 02-11) */
const emptyMessages: Record<MeetingFilter, string> = {
  all: "아직 회식이 없어요",
  created: "내가 만든 회식이 없어요",
  invited: "초대 받은 회식이 없어요",
};

interface MeetingListProps {
  meetings: MeetingSummary[];
  filter: MeetingFilter;
  /** 버튼이 드러나 있는 완료 회식 id (한 번에 하나만) */
  openRowId: string | null;
  onOpenRowChange: (id: string | null) => void;
  /** 완료 회식 정리 버튼: 방장은 삭제, 참석자는 나가기 (확인창을 띄운다) */
  onRemove: (meeting: MeetingSummary) => void;
  /** 확인창에서 확인해서 사라지는 중인 회식 id */
  removingId: string | null;
}

export default function MeetingList({
  meetings,
  filter,
  openRowId,
  onOpenRowChange,
  onRemove,
  removingId,
}: MeetingListProps) {
  if (meetings.length === 0) {
    return (
      <div className="mt-[54px] flex flex-col items-center">
        <Image src={emptyCheers} alt="" sizes="84px" className="size-[84px]" />
        <p className="text-body text-gray-500">{emptyMessages[filter]}</p>
      </div>
    );
  }

  return (
    <div className="mt-[22px] flex flex-col gap-[18px]">
      {sections.map(({ status, title }) => {
        const items = meetings.filter((meeting) => meeting.status === status);
        // 해당 상태의 회식이 없으면 섹션 자체를 숨긴다
        if (items.length === 0) return null;
        const isDone = status === "done";

        return (
          <section key={status} aria-label={title}>
            <div className="mb-1 flex items-center px-6">
              <h3 className="text-label font-bold text-gray-600">{title}</h3>
              <span className="ml-1.5 text-label leading-[1.4] font-extrabold tracking-[-0.3px] text-primary">
                {items.length}
              </span>
              {isDone && (
                <span className="ml-auto text-small font-medium text-gray-400">
                  왼쪽으로 밀어서 정리
                </span>
              )}
            </div>

            <ul>
              {items.map((meeting) => (
                <li key={meeting.id}>
                  {isDone ? (
                    <SwipeableRow
                      actionLabel={meeting.role === "host" ? "삭제" : "나가기"}
                      onAction={() => onRemove(meeting)}
                      isRemoving={removingId === meeting.id}
                      isOpen={openRowId === meeting.id}
                      onOpenChange={(open) => onOpenRowChange(open ? meeting.id : null)}
                    >
                      <MeetingCard meeting={meeting} />
                    </SwipeableRow>
                  ) : (
                    <MeetingCard meeting={meeting} />
                  )}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
