import Image from "next/image";
import { useState } from "react";

import calendarIcon from "@/assets/images/icons/calendar.png";
import lockIcon from "@/assets/images/icons/lock.png";
import Tag from "@/components/common/Tag";
import { toDateKey } from "@/components/create-meeting/format";
import { useHolidays } from "@/hooks/useHolidays";
import { errorMessage } from "@/lib/api";
import { getDateNonVoters } from "@/lib/roomApi";

import { toVoter } from "../roomMapper";
import { bestDate, formatDateShort, sortedDates } from "../roomLogic";
import type { DateCandidate, Room, Vote, Voter } from "../types";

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
 * 서버(GET /api/rooms/{roomId}/date-options) 값으로 그린다.
 * - 추가·삭제는 공식 = 방장만, 번개 = 누구나 (서버가 canManage로 알려 준다). 확정된 날짜는 지울 수 없다
 * - 익명 회식이면 "애매해요"·"안 돼요"를 누가 눌렀는지 안 보인다 (필수 멤버의 안 돼요만 보인다)
 * - 불참이거나 확정된 회식이면 투표할 수 없다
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
  const best = bestDate(room);
  const dates = sortedDates(room);
  const canAdd = room.dateRules.canManage;
  const today = toDateKey(new Date());
  // 후보 날짜에 공휴일 이름을 붙인다 (못 불러오면 이름만 빠진다)
  const holidays = useHolidays(dates[0]?.date ?? today, dates.at(-1)?.date ?? today);

  return (
    <div className="pt-[25px]">
      <div className="px-6">
        <h2 className="text-title2 text-gray-900">
          {room.type === "official" ? "언제가 좋으세요?" : "언제 모일까요?"}
        </h2>
        {room.anonymous && (
          <p className="mt-1.5 flex items-center gap-1 text-label text-gray-600">
            <Image src={lockIcon} alt="" sizes="16px" draggable={false} className="size-4" />
            ‘애매해요’·‘안 돼요’는 누가 눌렀는지 보이지 않아요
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
            {canAdd
              ? "날짜 후보를 추가해 주세요"
              : room.confirmed
                ? "날짜 후보가 없어요"
                : "방장이 아직 날짜를 올리지 않았어요"}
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
              holiday={holidays.get(date.date)}
              isBest={date.id === best?.id}
              onVote={(vote) => onVote(date.id, vote)}
              onDelete={canAdd && !date.confirmed ? () => onDelete(date.id) : undefined}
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
  holiday,
  isBest,
  onVote,
  onDelete,
}: {
  room: Room;
  date: DateCandidate;
  myName: string;
  /** 공휴일이면 이름 (예: 기독탄신일) */
  holiday?: string;
  isBest: boolean;
  onVote: (vote: Vote) => void;
  onDelete?: () => void;
}) {
  const { canVote, voterCount } = room.dateRules;
  const ratio = (count: number) => (voterCount > 0 ? (count / voterCount) * 100 : 0);

  // "4명 가능 · 1 애매 · 1 안 됨" (0인 건 빼고)
  const rest = [
    date.maybeCount ? `${date.maybeCount} 애매` : null,
    date.noCount ? `${date.noCount} 안 됨` : null,
  ].filter(Boolean);

  // 이름표: 돼요 → 애매 → 안 됨. 익명 회식이면 서버가 애매·안 됨 이름을 빼고 준다 (필수 멤버의 안 됨만 있다)
  const chips = [
    ...date.yes.map((voter) => ({ voter, vote: "yes" as const })),
    ...date.maybe.map((voter) => ({ voter, vote: "maybe" as const })),
    ...date.no.map((voter) => ({ voter, vote: "no" as const })),
  ];
  const requiredNo = date.no.filter((voter) => voter.required).length;
  const nameOf = (voter: Voter) => (voter.me ? myName : voter.name);

  return (
    <li className="border-b border-gray-100 px-6 pt-[18px] pb-5">
      <div className="flex items-center">
        <p className="text-subtitle font-bold text-gray-900">{formatDateShort(date.date)}</p>
        {isBest && <Tag className="ml-2">가장 많이 돼요</Tag>}
        <p className="ml-auto shrink-0 pl-3 text-caption text-gray-500">
          <span className="text-sub font-bold text-primary">{date.yesCount}명</span> 가능
          {rest.length > 0 && ` · ${rest.join(" · ")}`}
        </p>
      </div>
      {holiday && <p className="text-caption text-red-text">{holiday}</p>}

      {/* 돼요(보라) + 애매(주황) 비율 막대. 기준은 지금 참석 중인 인원 */}
      <div className="mt-2.5 flex h-2 overflow-hidden rounded-pill bg-gray-100">
        <span className="bg-primary" style={{ width: `${ratio(date.yesCount)}%` }} />
        <span className="bg-orange-light" style={{ width: `${ratio(date.maybeCount)}%` }} />
      </div>

      {chips.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {chips.map(({ voter, vote }) => (
            <span
              key={`${vote}-${voter.id}`}
              className={`inline-flex h-6 items-center rounded-xs bg-surface-tag px-2 text-caption ${
                vote === "yes" ? "text-tag-strong" : vote === "maybe" ? "text-tag" : "text-tag-weak"
              }`}
            >
              {nameOf(voter)}
              {vote === "maybe" && <span className="text-tag-weak">&nbsp;· 애매</span>}
              {vote === "no" && <span className="text-tag-weak">&nbsp;· 안 됨</span>}
            </span>
          ))}
        </div>
      )}

      {date.requiredUnavailable && (
        <p className="mt-2.5 flex min-h-[41px] items-center rounded-xl bg-red-50 px-3.5 text-label text-red-text">
          {requiredNo > 0 ? `필수 멤버 ${requiredNo}명이 안 돼요` : "필수 멤버가 안 돼요"}
        </p>
      )}

      {date.noResponseCount > 0 && <NonVoters room={room} date={date} nameOf={nameOf} />}

      {!canVote && (
        <p className="mt-3 text-caption text-gray-500">
          {room.confirmed ? "확정된 회식이라 투표할 수 없어요" : "불참 중에는 투표할 수 없어요"}
        </p>
      )}
      <div className="mt-3 grid grid-cols-3 gap-1.5" role="group" aria-label="내 투표">
        {voteOptions.map((option) => {
          const isSelected = date.myVote === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              disabled={!canVote}
              // 고른 답을 다시 누르면 투표를 취소한다
              onClick={() => onVote(option.value)}
              className={`h-[42px] rounded-md text-sub font-bold transition-colors disabled:opacity-50 ${
                isSelected ? option.selected : "bg-gray-100 text-gray-600"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {onDelete && (
        <div className="mt-1 flex translate-y-2 justify-end">
          <button type="button" onClick={onDelete} className="px-0.5 text-caption text-gray-500">
            삭제
          </button>
        </div>
      )}
    </li>
  );
}

/** "아직 응답 안 함 2명" → 누르면 이름을 불러와 펼친다 (익명이어도 보인다) */
function NonVoters({
  room,
  date,
  nameOf,
}: {
  room: Room;
  date: DateCandidate;
  nameOf: (voter: Voter) => string;
}) {
  const [state, setState] = useState<
    { status: "closed" } | { status: "loading" } | { status: "open"; text: string }
  >({ status: "closed" });

  const toggle = async () => {
    if (state.status === "open") return setState({ status: "closed" });
    if (state.status === "loading") return;
    setState({ status: "loading" });
    try {
      const voters = await getDateNonVoters(Number(room.id), Number(date.id));
      setState({ status: "open", text: voters.map(toVoter).map(nameOf).join(", ") });
    } catch (error) {
      setState({ status: "open", text: errorMessage(error) });
    }
  };

  return (
    <div className="mt-2.5">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={state.status === "open"}
        className="text-caption text-gray-500 underline-offset-2 hover:underline"
      >
        아직 응답 안 함 {date.noResponseCount}명 {state.status === "open" ? "접기" : "보기"}
      </button>
      {state.status === "open" && <p className="mt-1 text-caption text-gray-600">{state.text}</p>}
    </div>
  );
}
