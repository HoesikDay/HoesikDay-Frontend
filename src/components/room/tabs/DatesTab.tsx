import Image from "next/image";

import calendarIcon from "@/assets/images/icons/calendar.png";
import lockIcon from "@/assets/images/icons/lock.png";
import Tag from "@/components/common/Tag";

import {
  addedByLabel,
  bestDate,
  canAddCandidate,
  canDeleteCandidate,
  formatDateShort,
  memberName,
  sortedDates,
  tallyDate,
} from "../roomLogic";
import type { DateCandidate, Room, Vote } from "../types";

const voteOptions: { value: Vote; label: string; selected: string }[] = [
  { value: "yes", label: "돼요", selected: "bg-primary text-white" },
  {
    value: "maybe",
    label: "애매해요",
    selected: "bg-orange-50 text-orange shadow-[inset_0_0_0_1.5px_var(--color-orange)]",
  },
  { value: "no", label: "안 돼요", selected: "bg-gray-700 text-white" },
];

/**
 * 일정(공식) / 날짜(번개) 탭 (Figma 06-04, 07-02, 06B-01·02, 07N-01·03).
 * - 공식: 방장만 날짜 추가·삭제, "안 돼요"는 누가 눌렀는지 안 보임
 * - 번개: 누구나 추가, "○○님이 추가" 표시, 내가 올린 것만 삭제
 */
export default function DatesTab({
  room,
  myName,
  onOpenAdd,
  onVote,
  onDelete,
}: {
  room: Room;
  myName: string;
  onOpenAdd: () => void;
  onVote: (dateId: string, vote: Vote) => void;
  onDelete: (dateId: string) => void;
}) {
  const isOfficial = room.type === "official";
  const best = bestDate(room);
  const dates = sortedDates(room);
  const canAdd = canAddCandidate(room);

  return (
    <div className="pt-[25px]">
      <div className="px-6">
        <h2 className="text-title2 text-gray-900">
          {isOfficial ? "언제가 좋으세요?" : "언제 모일까요?"}
        </h2>
        {isOfficial && (
          <p className="mt-1.5 flex items-center gap-1 text-label text-gray-600">
            <Image src={lockIcon} alt="" sizes="16px" draggable={false} className="size-4" />
            ‘안 돼요’는 누가 눌렀는지 보이지 않아요
          </p>
        )}

        {/* 날짜 추가: 누르면 휠 시트가 열린다 */}
        {canAdd && (
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={onOpenAdd}
              className="h-[46px] min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-4 text-left text-sub text-gray-400"
            >
              날짜를 골라 후보에 추가해요
            </button>
            <button
              type="button"
              onClick={onOpenAdd}
              className="h-[46px] w-[54px] shrink-0 rounded-[10px] bg-primary-50 text-label font-bold text-primary-dark"
            >
              추가
            </button>
          </div>
        )}
      </div>

      {dates.length === 0 ? (
        <div className="flex flex-col items-center pt-14">
          <Image src={calendarIcon} alt="" sizes="64px" draggable={false} className="size-16" />
          <p className="mt-4 text-sub text-gray-500">
            {canAdd ? "날짜 후보를 추가해 주세요" : "방장이 아직 날짜를 올리지 않았어요"}
          </p>
        </div>
      ) : (
        <ul className={canAdd ? "mt-3" : "mt-[13px]"}>
          {dates.map((date) => (
            <DateCard
              key={date.id}
              room={room}
              date={date}
              myName={myName}
              isBest={date.id === best?.id}
              onVote={(vote) => onVote(date.id, vote)}
              onDelete={
                canDeleteCandidate(room, date.addedBy) ? () => onDelete(date.id) : undefined
              }
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function DateCard({
  room,
  date,
  myName,
  isBest,
  onVote,
  onDelete,
}: {
  room: Room;
  date: DateCandidate;
  myName: string;
  isBest: boolean;
  onVote: (vote: Vote) => void;
  onDelete?: () => void;
}) {
  const isOfficial = room.type === "official";
  const total = room.members.length;
  const tally = tallyDate(date, room.members);
  const myVote = date.votes[room.myId];

  // "4명 가능 · 1 애매 · 1 안 됨" (0인 건 빼고)
  const rest = [
    tally.maybe.length ? `${tally.maybe.length} 애매` : null,
    tally.no.length ? `${tally.no.length} 안 됨` : null,
  ].filter(Boolean);

  // 이름표: 돼요 → 애매 → (번개만) 안 됨. 공식은 "안 돼요"를 누가 눌렀는지 숨긴다
  const chips = [
    ...tally.yes.map((member) => ({ member, vote: "yes" as const })),
    ...tally.maybe.map((member) => ({ member, vote: "maybe" as const })),
    ...(isOfficial ? [] : tally.no.map((member) => ({ member, vote: "no" as const }))),
  ];

  return (
    <li className="border-b border-gray-100 px-6 pt-[18px] pb-5">
      <div className="flex items-center">
        <p className="text-subtitle font-bold text-gray-900">{formatDateShort(date.date)}</p>
        {isBest && <Tag className="ml-2">가장 많이 돼요</Tag>}
        <p className="ml-auto shrink-0 pl-3 text-caption text-gray-500">
          <span className="text-sub font-bold text-primary">{tally.yes.length}명</span> 가능
          {rest.length > 0 && ` · ${rest.join(" · ")}`}
        </p>
      </div>
      {!isOfficial && (
        <p className="text-caption text-gray-500">{addedByLabel(room, date.addedBy)}</p>
      )}

      {/* 돼요(보라) + 애매(주황) 비율 막대 */}
      <div className="mt-2.5 flex h-2 overflow-hidden rounded-pill bg-gray-100">
        <span className="bg-primary" style={{ width: `${(tally.yes.length / total) * 100}%` }} />
        <span
          className="bg-orange-light"
          style={{ width: `${(tally.maybe.length / total) * 100}%` }}
        />
      </div>

      {chips.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {chips.map(({ member, vote }) => (
            <span
              key={member.id}
              className={`inline-flex h-6 items-center rounded-xs bg-surface-tag px-2 text-caption ${
                vote === "yes" ? "text-tag-strong" : vote === "maybe" ? "text-tag" : "text-tag-weak"
              }`}
            >
              {memberName(room, member, myName)}
              {vote === "maybe" && <span className="text-tag-weak">&nbsp;· 애매</span>}
            </span>
          ))}
        </div>
      )}

      {tally.requiredNo > 0 && (
        <p className="mt-2.5 flex min-h-[41px] items-center rounded-xl bg-red-50 px-3.5 text-label text-red-text">
          필수 멤버 {tally.requiredNo}명이 안 돼요
        </p>
      )}

      <div className="mt-3 grid grid-cols-3 gap-1.5" role="group" aria-label="내 투표">
        {voteOptions.map((option) => {
          const isSelected = myVote === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onVote(option.value)}
              className={`h-[42px] rounded-md text-sub font-bold transition-colors ${
                isSelected ? option.selected : "bg-gray-100 text-gray-600"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {onDelete && (
        <div className="mt-1 flex justify-end">
          <button type="button" onClick={onDelete} className="px-0.5 text-caption text-gray-500">
            삭제
          </button>
        </div>
      )}
    </li>
  );
}
