import Image from "next/image";

import lockIcon from "@/assets/images/icons/lock.png";
import { formatDateChip } from "@/components/create-meeting/format";
import { categoryLabels } from "@/lib/restaurantApi";
import type { InvitePreview, VenueCandidatePreview } from "@/lib/roomApi";
import { stationLabel } from "@/types/location";

/**
 * 확정 전 초대 미리보기의 후보 목록.
 * 참여할지 정할 수 있게 날짜 후보와 장소 후보를 보여 준다.
 * 보기만 하는 목록이라 투표 버튼·표 수·올린 사람·금액은 없다 (서버도 주지 않는다).
 * 멤버와 투표 현황은 참여한 사람만 볼 수 있다고 맨 아래에 알려 준다
 */
export default function InviteCandidates({
  dateOptions,
  venueCandidates,
}: Pick<InvitePreview, "dateOptions" | "venueCandidates">) {
  return (
    <div className="mt-6">
      <div className="h-3 bg-gray-100" />

      <section className="px-6 pt-6" aria-label="날짜 후보">
        <SectionTitle label="날짜 후보" count={dateOptions.length} />
        {dateOptions.length === 0 ? (
          <EmptyText>아직 날짜 후보가 없어요</EmptyText>
        ) : (
          <ul className="mt-3 flex flex-wrap gap-2">
            {dateOptions.map((date) => (
              <li
                key={date}
                className="flex h-[38px] items-center rounded-lg bg-gray-50 px-3.5 text-sub font-bold text-gray-900"
              >
                {formatDateChip(date)}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="px-6 pt-8" aria-label="장소 후보">
        <SectionTitle label="장소 후보" count={venueCandidates.length} />
        {venueCandidates.length === 0 ? (
          <EmptyText>아직 장소 후보가 없어요</EmptyText>
        ) : (
          <ul className="mt-1.5">
            {venueCandidates.map((candidate, index) => (
              // 같은 이름의 가게가 두 번 올라올 수 있어서 순서로 구분한다
              <PlaceRow key={index} candidate={candidate} />
            ))}
          </ul>
        )}
      </section>

      <p className="mx-6 mt-6 flex items-center gap-1.5 rounded-[12px] bg-gray-50 px-4 py-3 text-caption text-gray-600">
        <Image src={lockIcon} alt="" sizes="16px" draggable={false} className="size-4 shrink-0" />
        멤버와 투표 현황은 참여한 사람만 볼 수 있어요
      </p>
    </div>
  );
}

/** "날짜 후보 2" */
function SectionTitle({ label, count }: { label: string; count: number }) {
  return (
    <h2 className="text-title2 text-gray-900">
      {label} <span className="text-primary">{count}</span>
    </h2>
  );
}

function EmptyText({ children }: { children: string }) {
  return <p className="mt-3 text-sub text-gray-500">{children}</p>;
}

/** 가게 한 줄: 이름 + "고기/구이 · 역삼역" (역이 없으면 종류만) */
function PlaceRow({ candidate }: { candidate: VenueCandidatePreview }) {
  const meta = [
    categoryLabels[candidate.category],
    candidate.station ? stationLabel(candidate.station) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li className="border-b border-gray-100 py-4 last:border-b-0">
      <p className="truncate text-subtitle font-bold text-gray-900">{candidate.name}</p>
      <p className="mt-0.5 truncate text-caption text-gray-500">{meta}</p>
    </li>
  );
}
