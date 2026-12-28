import Image from "next/image";

import checkWhite from "@/assets/icons/vote-check.svg";
import medalIcon from "@/assets/images/icons/medal.png";
import thumbIcon from "@/assets/images/icons/thumb.png";
import Tag from "@/components/common/Tag";

import { formatWon } from "../roomLogic";
import type { PlaceCandidate, Room, Voter } from "../types";

/** 장소 후보 카드: 이름·종류·역·금액, 투표 버튼, 이동 시간 4칸, 투표한 사람·삭제 */
export default function PlaceCard({
  room,
  candidate,
  myName,
  isFirst,
  onVote,
  onDelete,
}: {
  room: Room;
  candidate: PlaceCandidate;
  myName: string;
  isFirst: boolean;
  onVote: () => void;
  onDelete?: () => void;
}) {
  const { place } = candidate;
  const voted = candidate.votedByMe;
  const { canVote } = room.placeRules;
  const nameOf = (voter: Voter) => (voter.me ? myName : voter.name);
  const meta = [
    place.category,
    place.station,
    candidate.price ? `1인 ${formatWon(candidate.price)}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const stats = [
    { label: "회사에서", value: candidate.fromOffice },
    { label: "내 귀가", value: candidate.myHome, highlight: true },
    { label: "귀가 평균", value: candidate.avgHome },
    { label: "최장", value: candidate.maxHome },
  ];

  return (
    <li className="border-b border-gray-100 px-6 py-5">
      <div className="flex items-start">
        <div className="min-w-0 flex-1">
          {isFirst && (
            <Tag className="mb-1.5">
              <Image src={medalIcon} alt="" sizes="14px" draggable={false} className="size-3.5" />
              1위
            </Tag>
          )}
          <p className="truncate text-subtitle font-bold text-gray-900">{place.name}</p>
          <p className="truncate text-caption text-gray-500">{meta}</p>
          {room.type === "flash" && (
            <p className="text-caption text-gray-500">
              {candidate.addedBy.me ? "내가 추가" : `${candidate.addedBy.name}님이 추가`}
            </p>
          )}
        </div>
        <button
          type="button"
          aria-pressed={voted}
          aria-label={`${place.name} 투표 ${candidate.voteCount}표`}
          // 불참이거나 확정된 회식이면 투표할 수 없다. 이미 투표했으면 누르면 취소
          disabled={!canVote}
          onClick={onVote}
          className={`ml-3 flex h-10 w-[72px] shrink-0 items-center justify-center gap-1.5 rounded-md text-sub font-bold transition-colors disabled:opacity-50 ${
            voted ? "bg-primary text-white" : "bg-gray-100 text-gray-700"
          }`}
        >
          {voted ? (
            <Image src={checkWhite} alt="" draggable={false} />
          ) : (
            <Image src={thumbIcon} alt="" sizes="18px" draggable={false} className="size-[18px]" />
          )}
          {candidate.voteCount}
        </button>
      </div>

      <dl className="mt-3.5 grid h-[68px] grid-cols-4 items-center rounded-lg bg-gray-50 text-center">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt className="text-tiny text-gray-500">{stat.label}</dt>
            {/* 받는 중이면 회색 막대, 계산할 수 없으면(집·위치 정보 없음, 경로 없음) "-" */}
            <dd
              className={`text-heading font-bold ${stat.highlight ? "text-primary" : "text-gray-900"}`}
            >
              {stat.value !== null ? (
                `${stat.value}분`
              ) : room.travel === "loading" ? (
                // 받는 중: 숫자 자리에 회색 막대
                <span className="inline-block h-5 w-9 animate-pulse rounded-sm bg-gray-200 align-middle" />
              ) : (
                "-"
              )}
            </dd>
          </div>
        ))}
      </dl>

      {(candidate.voters.length > 0 || onDelete) && (
        <div className="mt-2.5 flex items-start">
          <div className="flex flex-1 flex-wrap gap-1.5">
            {candidate.voters.map((voter) => (
              <span
                key={voter.id}
                className="inline-flex h-6 items-center rounded-xs bg-surface-tag px-2 text-caption text-tag-weak"
              >
                {nameOf(voter)}
              </span>
            ))}
          </div>
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="ml-3 h-6 shrink-0 px-0.5 text-caption text-gray-500"
            >
              삭제
            </button>
          )}
        </div>
      )}
    </li>
  );
}
