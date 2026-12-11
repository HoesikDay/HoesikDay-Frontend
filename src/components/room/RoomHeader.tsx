import Image from "next/image";

import chevronRight from "@/assets/icons/chevron-right.svg";
import flashIcon from "@/assets/images/home/meeting-flash.png";
import Tag from "@/components/common/Tag";

import { formatDateLong, summaryLine } from "./roomLogic";
import type { Room } from "./types";

/**
 * 회식방 윗부분 (Figma 06-01, 06-09).
 * 종류·확정 이름표 → 회식 이름 → 요약 줄 → (확정됐으면 날짜·장소 띠)
 */
export default function RoomHeader({
  room,
  onShowLastTrain,
}: {
  room: Room;
  /** 확정 띠의 "막차 보기". 없으면(참여 전) 날짜·장소만 보여준다 */
  onShowLastTrain?: () => void;
}) {
  const confirmedDate =
    room.confirmed && room.dates.find((date) => date.id === room.confirmed?.dateId);
  const confirmedPlace =
    room.confirmed && room.places.find((place) => place.id === room.confirmed?.placeId);

  return (
    <section className="px-6 pt-3">
      <div className="flex gap-1.5">
        {room.type === "official" ? (
          <Tag>공식 회식</Tag>
        ) : (
          <Tag>
            <Image src={flashIcon} alt="" sizes="14px" draggable={false} className="size-3.5" />
            번개
          </Tag>
        )}
        {room.confirmed && <Tag>확정</Tag>}
      </div>

      <h1 className="mt-2 text-title1 text-gray-900">{room.name}</h1>

      <p className="mt-[7px] text-sub text-gray-600">{summaryLine(room)}</p>

      {confirmedDate && confirmedPlace && (
        <button
          type="button"
          onClick={onShowLastTrain}
          disabled={!onShowLastTrain}
          className="mt-4 flex h-[73px] w-full items-center rounded-xl bg-primary-50 pr-3.5 pl-4 text-left"
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate text-body font-bold text-primary-dark">
              {formatDateLong(confirmedDate.date, room.startMinutes)}
            </span>
            <span className="block truncate text-caption text-gray-700">
              {confirmedPlace.place.name}에서 만나요
            </span>
          </span>
          {onShowLastTrain && (
            <>
              <span className="ml-3 shrink-0 text-caption text-primary-dark">막차 보기</span>
              <span className="ml-3.5 flex size-5 shrink-0 items-center justify-center">
                <Image src={chevronRight} alt="" draggable={false} />
              </span>
            </>
          )}
        </button>
      )}
    </section>
  );
}
