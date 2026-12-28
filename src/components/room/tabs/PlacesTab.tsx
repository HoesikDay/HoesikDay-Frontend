import Image from "next/image";
import { useState } from "react";

import dishIcon from "@/assets/images/icons/dish.png";
import pinIcon from "@/assets/images/icons/pin.png";

import { sortPlaces, type PlaceSort } from "../roomLogic";
import type { AreaRecommendation, Room, TravelState } from "../types";
import AreaList from "./AreaList";
import PlaceCard from "./PlaceCard";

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
        ? "확정된 회식은 추정 시간이라 실제보다 짧을 수 있어요"
        : "지금은 추정 시간이라 실제보다 짧을 수 있어요";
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
