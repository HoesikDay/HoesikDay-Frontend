import Image from "next/image";

import chevronRight from "@/assets/icons/chevron-right.svg";
import meetingFlash from "@/assets/images/home/meeting-flash.png";
import meetingOfficial from "@/assets/images/home/meeting-official.png";
import type { MeetingSummary } from "@/types/meeting";

/** 회식 종류 아이콘: 공식 회식은 고기, 번개는 번개 (Figma에서 번개는 살짝 기울어져 있음) */
function MeetingIcon({ type }: { type: MeetingSummary["type"] }) {
  return (
    <span className="flex size-[42px] shrink-0 items-center justify-center rounded-lg bg-gray-100">
      {type === "official" ? (
        <Image
          src={meetingOfficial}
          alt="공식 회식"
          sizes="30px"
          draggable={false}
          className="size-[30px]"
        />
      ) : (
        <Image
          src={meetingFlash}
          alt="번개"
          sizes="31px"
          draggable={false}
          className="size-[30.6px] rotate-[5.16deg]"
        />
      )}
    </span>
  );
}

/**
 * 홈 목록의 회식 한 줄 (높이 69px).
 * 아이콘 · 이름 · 보조 문구(날짜 · 장소) · 방장 배지 · 오른쪽 화살표
 */
export default function MeetingCard({ meeting }: { meeting: MeetingSummary }) {
  // 진행 중이면 아직 날짜가 없으니 "일정 조율 중"
  const subtitle = `${meeting.dateLabel ?? "일정 조율 중"} · ${meeting.place}`;

  // TODO: 회식 상세 화면이 생기면 Link로 바꿔서 이동시키기
  return (
    <div className="flex h-[69px] items-center bg-white px-6">
      <MeetingIcon type={meeting.type} />

      <div className="ml-3.5 min-w-0 flex-1">
        <p className="truncate text-body font-bold text-gray-900">{meeting.name}</p>
        <p className="truncate text-caption text-gray-500">{subtitle}</p>
      </div>

      {meeting.role === "host" && (
        <span className="ml-3 flex h-6 shrink-0 items-center rounded-xs bg-surface-tag px-2 text-caption font-medium text-tag">
          방장
        </span>
      )}

      <span className="ml-3.5 flex size-5 shrink-0 items-center justify-center">
        <Image src={chevronRight} alt="" draggable={false} />
      </span>
    </div>
  );
}
