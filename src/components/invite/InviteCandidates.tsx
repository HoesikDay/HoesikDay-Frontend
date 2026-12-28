import Image from "next/image";
import type { ReactNode } from "react";

import utensilsIcon from "@/assets/icons/utensils.svg";
import { categoryLabels } from "@/lib/restaurantApi";
import type { InvitePreview, VenueCandidatePreview } from "@/lib/roomApi";
import { stationLabel } from "@/types/location";

import { isInviteConfirmed } from "./inviteRoom";

const weekdays = ["일", "월", "화", "수", "목", "금", "토"];

/** "2026-11-26" → { month: 11, day: 26, weekday: "목" } */
function splitDate(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return { month, day, weekday: weekdays[new Date(year, month - 1, day).getDay()] };
}

/**
 * 초대 미리보기 아랫부분 (Figma 05-01B · 후보 한 화면).
 * - 확정 전: 날짜 후보와 장소 후보를 한 화면에 이어서 보여 준다
 * - 확정됨: 후보 대신 확정된 날짜와 장소
 * 표 수·금액·올린 사람은 보여 주지 않는다 (서버도 주지 않는다)
 */
export default function InviteCandidates({ preview }: { preview: InvitePreview }) {
  if (isInviteConfirmed(preview)) {
    return (
      <div className="mt-6 px-6">
        <Section title="확정된 회식" note="참여하면 가는 길을 알려줘요">
          <ListBox>
            <DateRow date={preview.confirmedDate ?? ""} time={preview.startTime} />
            <PlaceRow name={preview.confirmedPlaceName ?? ""} />
          </ListBox>
        </Section>
      </div>
    );
  }

  const { dateOptions, venueCandidates } = preview;
  return (
    <div className="mt-6 flex flex-col gap-[22px] px-6">
      <Section title="날짜 후보" count={dateOptions.length} note="참여하면 투표할 수 있어요">
        {dateOptions.length === 0 ? (
          <EmptyText>아직 날짜 후보가 없어요</EmptyText>
        ) : (
          <ListBox>
            {dateOptions.map((date) => (
              <DateRow key={date} date={date} />
            ))}
          </ListBox>
        )}
      </Section>

      <Section
        title="장소 후보"
        count={venueCandidates.length}
        note="참여하면 내 귀가 시간이 보여요"
      >
        {venueCandidates.length === 0 ? (
          <EmptyText>아직 장소 후보가 없어요</EmptyText>
        ) : (
          <ListBox>
            {venueCandidates.map((candidate, index) => (
              // 같은 이름의 가게가 두 번 올라올 수 있어서 순서로 구분한다
              <PlaceRow key={index} name={candidate.name} meta={placeMeta(candidate)} />
            ))}
          </ListBox>
        )}
      </Section>
    </div>
  );
}

/** "고기/구이 · 역삼역" (역이 없으면 종류만) */
function placeMeta(candidate: VenueCandidatePreview) {
  return [
    categoryLabels[candidate.category],
    candidate.station ? stationLabel(candidate.station) : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** 제목 줄 "날짜 후보 2 ······ 참여하면 투표할 수 있어요" + 내용 */
function Section({
  title,
  count,
  note,
  children,
}: {
  title: string;
  count?: number;
  note: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={title} className="flex flex-col gap-2.5">
      <div className="flex items-baseline justify-between gap-3 leading-[1.4]">
        <h2 className="shrink-0 text-body leading-[1.4] font-bold text-gray-900">
          {title}
          {count !== undefined && <span className="text-primary"> {count}</span>}
        </h2>
        <p className="truncate text-small leading-[1.4] text-gray-500">{note}</p>
      </div>
      {children}
    </section>
  );
}

/** 테두리 하나로 묶은 목록. 줄 사이에 얇은 선 */
function ListBox({ children }: { children: ReactNode }) {
  return (
    <ul className="divide-y divide-gray-100 overflow-hidden rounded-lg border-[1.5px] border-gray-200">
      {children}
    </ul>
  );
}

/** 날짜 한 줄: 작은 "11월" 위에 큰 "26", 옆에 "목요일" (확정이면 "목요일 19:30") */
function DateRow({ date, time }: { date: string; time?: string }) {
  const { month, day, weekday } = splitDate(date);
  return (
    <li className="flex items-center gap-3 px-3.5 py-3">
      <span className="flex w-10 shrink-0 flex-col items-center">
        <span className="text-[10px] leading-[1.4] font-medium text-gray-500">{month}월</span>
        <span className="text-[18px] leading-[1.1] font-black text-gray-900">{day}</span>
      </span>
      <span className="min-w-0 flex-1 truncate text-sub leading-[1.4] font-bold text-gray-900">
        {weekday}요일{time && ` ${time}`}
      </span>
    </li>
  );
}

/** 가게 한 줄: 수저 아이콘 + 이름 + 종류·역 */
function PlaceRow({ name, meta }: { name: string; meta?: string }) {
  return (
    <li className="flex items-center gap-3 px-3.5 py-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-gray-100">
        <Image src={utensilsIcon} alt="" draggable={false} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.4]">
        <span className="truncate text-sub leading-[1.4] font-bold text-gray-900">{name}</span>
        {meta && <span className="truncate text-small leading-[1.4] text-gray-600">{meta}</span>}
      </span>
    </li>
  );
}

function EmptyText({ children }: { children: string }) {
  return (
    <p className="rounded-lg bg-gray-50 px-4 py-4 text-center text-label text-gray-500">
      {children}
    </p>
  );
}
