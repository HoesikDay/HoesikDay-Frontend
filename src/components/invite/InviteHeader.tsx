import Image from "next/image";

import flashIcon from "@/assets/images/home/meeting-flash.png";
import Tag from "@/components/common/Tag";
import { formatDateLong } from "@/components/room/roomLogic";
import type { InvitePreview } from "@/lib/roomApi";

import { toMinutes } from "./inviteRoom";

/**
 * 초대 링크 미리보기 윗부분 (Figma 05-01).
 * 종류·확정 이름표 → 회식 이름 → "○○님이 초대했어요" → 요약 줄 → (확정됐으면 날짜·장소 띠).
 * 회식방 윗부분(RoomHeader)과 같은 모양이고, 미리보기 응답만으로 그린다
 */
export default function InviteHeader({ preview }: { preview: InvitePreview }) {
  const confirmed = Boolean(preview.confirmedDate && preview.confirmedPlaceName);
  const summary = [
    `${preview.hostOfficeArea} 출발`,
    `${preview.startTime}~${preview.endTime}`,
    `${preview.memberCount}명 참여`,
  ].join(" · ");

  return (
    <section className="px-6 pt-3">
      <div className="flex gap-1.5">
        {preview.type === "OFFICIAL" ? (
          <Tag>공식 회식</Tag>
        ) : (
          <Tag>
            <Image src={flashIcon} alt="" sizes="14px" draggable={false} className="size-3.5" />
            번개
          </Tag>
        )}
        {confirmed && <Tag>확정</Tag>}
      </div>

      <h1 className="mt-2 text-title1 text-gray-900">{preview.title}</h1>

      <div className="mt-[15px] flex items-center rounded-xl bg-primary-50 px-3.5 py-[12px]">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-body font-bold text-white">
          {preview.hostName.slice(0, 1)}
        </span>
        <div className="ml-2.5 min-w-0">
          <p className="text-sub font-bold text-primary-dark">{preview.hostName}님이 초대했어요</p>
          <p className="text-caption text-gray-600">
            {preview.type === "FLASH"
              ? "오늘 갈 사람을 모으고 있어요"
              : "함께 일정과 장소를 정하고 있어요"}{" "}
            · {preview.memberCount}명 참여 중
          </p>
        </div>
      </div>

      <p className="mt-1.5 text-sub text-gray-600">{summary}</p>

      {preview.confirmedDate && preview.confirmedPlaceName && (
        <div className="mt-4 flex h-[73px] w-full flex-col justify-center rounded-xl bg-primary-50 px-4">
          <span className="block truncate text-body font-bold text-primary-dark">
            {formatDateLong(preview.confirmedDate, toMinutes(preview.startTime))}
          </span>
          <span className="block truncate text-caption text-gray-700">
            {preview.confirmedPlaceName}에서 만나요
          </span>
        </div>
      )}
    </section>
  );
}
