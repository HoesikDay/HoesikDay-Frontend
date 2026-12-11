"use client";

import Image from "next/image";
import { type ReactNode, useState } from "react";

import lockIcon from "@/assets/images/icons/lock.png";
import { formatDateChip } from "@/components/create-meeting/format";
import RoomTabs from "@/components/room/RoomTabs";
import type { RoomTab } from "@/components/room/types";
import { categoryLabels } from "@/lib/restaurantApi";
import type { InvitePreview, VenueCandidatePreview } from "@/lib/roomApi";
import { stationLabel } from "@/types/location";

import { isInviteConfirmed } from "./inviteRoom";

/**
 * 초대 미리보기 아랫부분. 회식방처럼 멤버·날짜·장소·확정 탭으로 나눠 보여 준다.
 * - 멤버: 몇 명인지만. 누가 오는지는 참여해야 볼 수 있다
 * - 날짜·장소: 후보 목록만. 표 수·금액은 보여 주지 않는다 (서버도 주지 않는다)
 * - 확정: 확정된 회식에서만 탭이 생긴다
 * 탭마다 "참여하면 ○○할 수 있어요"를 붙여 참여할 이유를 알려 준다
 */
export default function InviteTabs({ preview }: { preview: InvitePreview }) {
  const confirmed = isInviteConfirmed(preview);
  const [tab, setTab] = useState<RoomTab>("member");

  const tabs: { key: RoomTab; label: string }[] = [
    { key: "member", label: "멤버" },
    { key: "date", label: preview.type === "OFFICIAL" ? "일정" : "날짜" },
    { key: "place", label: "장소" },
    ...(confirmed ? [{ key: "confirm" as const, label: "확정" }] : []),
  ];

  return (
    <>
      <RoomTabs tabs={tabs} value={tab} onChange={setTab} confirmed={confirmed} />
      <div className="px-6 pt-6">
        {tab === "member" && <MemberPanel count={preview.memberCount} />}
        {tab === "date" && <DatePanel dateOptions={preview.dateOptions} />}
        {tab === "place" && <PlacePanel venueCandidates={preview.venueCandidates} />}
        {tab === "confirm" && confirmed && <ConfirmPanel preview={preview} />}
      </div>
    </>
  );
}

/* ── 멤버 ─────────────────────────── */

function MemberPanel({ count }: { count: number }) {
  return (
    <section aria-label="멤버">
      <SectionTitle label="멤버" count={count} />
      <div className="mt-3 flex gap-2.5 rounded-xl bg-gray-50 px-4 py-3.5">
        <Image
          src={lockIcon}
          alt=""
          sizes="18px"
          draggable={false}
          className="mt-px size-[18px] shrink-0"
        />
        <div>
          <p className="text-sub font-bold text-gray-900">초대를 수락하면 멤버를 볼 수 있어요</p>
          <p className="mt-1 text-caption text-gray-600">
            누가 오는지, 술은 마시는지, 못 먹는 음식은 뭔지 참여한 사람만 볼 수 있어요
          </p>
        </div>
      </div>
    </section>
  );
}

/* ── 날짜 ─────────────────────────── */

function DatePanel({ dateOptions }: Pick<InvitePreview, "dateOptions">) {
  return (
    <section aria-label="날짜 후보">
      <h2 className="text-title2 text-gray-900">언제 모일까요?</h2>
      {dateOptions.length === 0 ? (
        <EmptyText>아직 날짜 후보가 없어요</EmptyText>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {dateOptions.map((date) => (
            <li key={date}>
              <Card>
                <p className="text-subtitle font-bold text-gray-900">{formatDateChip(date)}</p>
              </Card>
            </li>
          ))}
        </ul>
      )}
      <Note>참여하면 되는 날에 투표할 수 있어요</Note>
    </section>
  );
}

/* ── 장소 ─────────────────────────── */

function PlacePanel({ venueCandidates }: Pick<InvitePreview, "venueCandidates">) {
  return (
    <section aria-label="장소 후보">
      <SectionTitle label="장소 후보" count={venueCandidates.length} />
      {venueCandidates.length === 0 ? (
        <EmptyText>아직 장소 후보가 없어요</EmptyText>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {venueCandidates.map((candidate, index) => (
            // 같은 이름의 가게가 두 번 올라올 수 있어서 순서로 구분한다
            <li key={index}>
              <PlaceCard candidate={candidate} />
            </li>
          ))}
        </ul>
      )}
      <Note>참여하면 내 귀가 시간을 보고 투표할 수 있어요</Note>
    </section>
  );
}

/** 가게 카드: 이름 + "고기/구이 · 역삼역" (역이 없으면 종류만) */
function PlaceCard({ candidate }: { candidate: VenueCandidatePreview }) {
  const meta = [
    categoryLabels[candidate.category],
    candidate.station ? stationLabel(candidate.station) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Card>
      <p className="truncate text-subtitle font-bold text-gray-900">{candidate.name}</p>
      <p className="mt-0.5 truncate text-caption text-gray-500">{meta}</p>
    </Card>
  );
}

/* ── 확정 ─────────────────────────── */

function ConfirmPanel({ preview }: { preview: InvitePreview }) {
  return (
    <section aria-label="확정된 회식">
      <h2 className="text-title2 text-gray-900">확정된 회식</h2>
      <Card className="mt-3">
        <dl className="flex flex-col gap-2 text-sub">
          <ConfirmRow
            label="날짜"
            value={`${confirmedDateLabel(preview.confirmedDate ?? "")} ${preview.startTime}`}
          />
          <ConfirmRow label="장소" value={preview.confirmedPlaceName ?? ""} />
        </dl>
      </Card>
      <Note>참여하면 내 집까지 가는 길과 막차를 알려줘요</Note>
    </section>
  );
}

function ConfirmRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="shrink-0 text-gray-500">{label}</dt>
      <dd className="truncate font-bold text-gray-900">{value}</dd>
    </div>
  );
}

const weekdays = ["일", "월", "화", "수", "목", "금", "토"];

/** "2026-11-26" → "11월 26일 (목)" */
function confirmedDateLabel(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  const weekday = weekdays[new Date(year, month - 1, day).getDay()];
  return `${month}월 ${day}일 (${weekday})`;
}

/* ── 공통 ─────────────────────────── */

/** "장소 후보 2" */
function SectionTitle({ label, count }: { label: string; count: number }) {
  return (
    <h2 className="text-title2 text-gray-900">
      {label} <span className="text-primary">{count}</span>
    </h2>
  );
}

/** 테두리 카드 한 장 */
function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-gray-100 px-4 py-3.5 ${className}`}>{children}</div>
  );
}

/** 카드 아래 "참여하면 ○○할 수 있어요" */
function Note({ children }: { children: string }) {
  return <p className="mt-3 text-caption text-gray-500">{children}</p>;
}

function EmptyText({ children }: { children: string }) {
  return <p className="mt-3 text-sub text-gray-500">{children}</p>;
}
