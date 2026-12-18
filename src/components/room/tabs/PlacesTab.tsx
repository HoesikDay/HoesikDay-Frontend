import Image from "next/image";
import { useState } from "react";

import checkWhite from "@/assets/icons/vote-check.svg";
import dishIcon from "@/assets/images/icons/dish.png";
import medalIcon from "@/assets/images/icons/medal.png";
import pinIcon from "@/assets/images/icons/pin.png";
import thumbIcon from "@/assets/images/icons/thumb.png";
import Tag from "@/components/common/Tag";

import { formatWon, sortPlaces, type PlaceSort } from "../roomLogic";
import type { AreaRecommendation, Areas, PlaceCandidate, Room, TravelState, Voter } from "../types";

const sortOptions: { value: PlaceSort; label: string }[] = [
  { value: "votes", label: "투표순" },
  { value: "home", label: "귀가 편한 순" },
];

/**
 * 후보 목록 아래 안내. 카카오 시간이면 따로 알리지 않고, 추정이면 실제보다 짧을 수 있다고 밝힌다.
 * 추정은 확정된 회식이 대부분이고, 확정 전이어도 카카오 한도·장애 때 온다
 */
function travelNotice(travel: TravelState, confirmed: boolean) {
  switch (travel) {
    case "kakao":
      return null;
    case "estimate":
      return confirmed
        ? "확정된 회식은 자체 서비스 추정 시간으로 계산되어 실제보다 짧을 수 있어요"
        : "지금은 자체 서비스 추정 시간으로 계산되어 실제보다 짧을 수 있어요";
    case "loading":
      return "이동 시간을 계산하고 있어요";
    case "failed":
      return "이동 시간을 불러오지 못했어요";
  }
}

/**
 * 장소 탭 (Figma 06-05, 07-03, 06B-03, 07-06, 07N-02·04).
 * 추천 동네 → 후보 목록 (투표순 / 귀가 편한 순) → 이동 시간 안내 (추정·받는 중·못 받음일 때만).
 * 추천 동네는 GET /api/rooms/{roomId}/areas (서버가 최대 5곳, 옆으로 밀어서 본다)
 * 후보·투표는 GET /api/rooms/{roomId}/venue-candidates, 시간·택시비는 .../travel-times 값으로 그린다
 * - 추가: 공식 = 방장만 (참석자에게 "장소 후보는 방장이 올려요" 안내), 번개 = 누구나 ("○○님이 추가" 표시)
 * - 삭제: 방장은 전부, 번개는 내가 올린 것만 (서버가 canDelete로 알려 준다)
 * - 불참이거나 확정된 회식이면 투표할 수 없다
 */
export default function PlacesTab({
  room,
  myName,
  onVote,
  onDelete,
  onShowArea,
}: {
  room: Room;
  myName: string;
  onVote: (placeId: string) => void;
  onDelete: (placeId: string) => void;
  /** "이 동네 가게 보기" */
  onShowArea: (area: AreaRecommendation) => void;
}) {
  const [sort, setSort] = useState<PlaceSort>("votes");
  const places = sortPlaces(room.places, sort);
  const topVotes = Math.max(0, ...room.places.map((place) => place.voteCount));
  const notice = travelNotice(room.travel, Boolean(room.confirmed));

  return (
    <div className="pt-[25px]">
      {room.areas && (
        <>
          <AreaList areas={room.areas} onShowArea={onShowArea} />
          <div className="mt-6 h-3 bg-gray-100" />
        </>
      )}

      {/* 공식 회식 참석자: 후보는 방장만 올린다 (Figma 07N-04). 확정된 회식이면 아무도 못 바꾼다 */}
      {!room.placeRules.canAdd && (
        <p className="mx-6 mt-4 flex gap-1.5 rounded-[12px] bg-gray-50 px-4 py-3 text-caption text-gray-600">
          <Image
            src={pinIcon}
            alt=""
            sizes="16px"
            draggable={false}
            className="mt-0.5 size-4 shrink-0"
          />
          {room.confirmed
            ? "확정된 회식이라 장소 후보를 바꿀 수 없어요"
            : "장소 후보는 방장이 올려요. 마음에 드는 곳에 투표해 주세요"}
        </p>
      )}

      <div className="mt-6 flex items-center px-6">
        <h2 className="text-title2 text-gray-900">
          후보 <span className="text-primary">{room.places.length}</span>
        </h2>
        <div className="ml-auto flex gap-2" role="group" aria-label="정렬">
          {sortOptions.map((option) => {
            const isActive = sort === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSort(option.value)}
                className={`h-[34px] rounded-pill px-3.5 text-label font-bold transition-colors ${
                  isActive ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-700"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {places.length === 0 ? (
        <div className="flex flex-col items-center pt-12 pb-6">
          <Image src={dishIcon} alt="" sizes="64px" draggable={false} className="size-16" />
          <p className="mt-4 text-sub text-gray-500">아직 후보가 없어요</p>
        </div>
      ) : (
        <>
          <ul className="mt-1.5">
            {places.map((candidate) => (
              <PlaceCard
                key={candidate.id}
                room={room}
                candidate={candidate}
                myName={myName}
                isFirst={topVotes > 0 && candidate.voteCount === topVotes}
                onVote={() => onVote(candidate.id)}
                onDelete={candidate.canDelete ? () => onDelete(candidate.id) : undefined}
              />
            ))}
          </ul>
          {notice && <p className="mt-4 px-6 text-caption text-gray-500">{notice}</p>}
        </>
      )}
    </div>
  );
}

/** "여기서 모이면 공평해요" 추천 동네 카드들. 추천할 곳이 없으면 이유를 안내한다 */
function AreaList({
  areas,
  onShowArea,
}: {
  areas: NonNullable<Areas>;
  onShowArea: (area: AreaRecommendation) => void;
}) {
  return (
    <>
      <h2 className="px-6 text-title2 text-gray-900">여기서 모이면 공평해요</h2>
      {areas.list.length === 0 ? (
        <p className="mx-6 mt-3.5 rounded-xl bg-gray-50 px-4 py-5 text-center text-caption text-gray-500">
          {/* 귀가 평균은 지금 참석 중이고 집 정보가 있는 멤버로만 계산한다 */}
          {areas.commuteMemberCount === 0
            ? "참석자의 집 정보가 모이면 추천해 드려요"
            : "모두가 지하철로 가기 편한 동네를 찾지 못했어요"}
        </p>
      ) : (
        <ul className="mt-3.5 flex snap-x snap-mandatory scroll-px-6 gap-2.5 overflow-x-auto px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {areas.list.map((area, index) => (
            <li key={area.stationId} className="shrink-0 snap-start">
              <button
                type="button"
                onClick={() => onShowArea(area)}
                className="flex h-[152px] w-[156px] flex-col rounded-xl bg-gray-50 px-3.5 pt-[13px] text-left"
              >
                <span className="text-caption font-bold text-primary">추천 {index + 1}</span>
                <span className="mt-px text-lead font-bold text-gray-900">{area.name}</span>
                {/* 회식에 회사 위치가 없으면 "회사에서" 시간이 없다 */}
                {area.fromOffice !== null && (
                  <span className="mt-[7px] flex w-full justify-between text-caption">
                    <span className="text-gray-600">회사에서</span>
                    <span className="font-bold text-gray-800">{area.fromOffice}분</span>
                  </span>
                )}
                <span
                  className={`${area.fromOffice !== null ? "mt-0.5" : "mt-[7px]"} flex w-full justify-between text-caption`}
                >
                  <span className="text-gray-600">귀가 평균</span>
                  <span className="font-bold text-gray-800">{area.avgHome}분</span>
                </span>
                <span className="mt-[9px] text-caption font-bold text-primary">
                  이 동네 가게 보기 →
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function PlaceCard({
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

      {candidate.taxi !== null && (
        <p className="mt-2 px-0.5 text-caption text-gray-500">
          끝나고 택시 타면 약 <b className="font-bold text-gray-800">{formatWon(candidate.taxi)}</b>
        </p>
      )}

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
