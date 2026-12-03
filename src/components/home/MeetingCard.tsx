import Image from "next/image";
import Link from "next/link";

import chevronRight from "@/assets/icons/chevron-right.svg";
import MeetingTypeIcon from "@/components/common/MeetingTypeIcon";
import type { MeetingSummary } from "@/types/meeting";

/**
 * 홈 목록의 회식 한 줄 (높이 69px).
 * 아이콘 · 이름 · 보조 문구(날짜 · 장소) · 방장 배지 · 오른쪽 화살표
 */
export default function MeetingCard({ meeting }: { meeting: MeetingSummary }) {
  // 진행 중이면 아직 날짜가 없으니 "일정 조율 중"
  const subtitle = `${meeting.dateLabel ?? "일정 조율 중"} · ${meeting.place}`;

  return (
    <Link href={`/meetings/${meeting.id}`} className="flex h-[69px] items-center bg-white px-6">
      <MeetingTypeIcon type={meeting.type} />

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
    </Link>
  );
}
