import Image from "next/image";

import chevronRight from "@/assets/icons/chevron-right.svg";
import flashIcon from "@/assets/images/home/meeting-flash.png";
import Tag from "@/components/common/Tag";

import { formatDateLong, summaryLine } from "./roomLogic";
import type { Room } from "./types";

/**
 * 회식방 윗부분 (Figma 06-01, 06-09, 05-01).
 * 종류·확정 이름표 → 회식 이름 → (초대받은 안내) → 요약 줄 → (확정됐으면 날짜·장소 띠)
 */
export default function RoomHeader({
  room,
  hostName,
  onShowLastTrain,
}: {
  room: Room;
  hostName: string;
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

      {/* 초대 링크로 들어와서 아직 참여 전 (Figma 05-01) */}
      {!room.joined && (
        <div className="mt-[15px] flex items-center rounded-xl bg-primary-50 px-3.5 py-[12px]">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-body font-bold text-white">
            {hostName.slice(0, 1)}
          </span>
          <div className="ml-2.5 min-w-0">
            <p className="text-sub font-bold text-primary-dark">{hostName}님이 초대했어요</p>
            <p className="text-caption text-gray-600">
              {room.type === "flash"
                ? "오늘 갈 사람을 모으고 있어요"
                : "함께 일정과 장소를 정하고 있어요"}{" "}
              · {room.members.length}명 참여 중
            </p>
          </div>
        </div>
      )}

      <p className={`text-sub text-gray-600 ${room.joined ? "mt-[7px]" : "mt-1.5"}`}>
        {summaryLine(room)}
      </p>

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
