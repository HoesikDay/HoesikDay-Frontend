import Image from "next/image";

import lockIcon from "@/assets/images/icons/lock.png";
import type { MeetingType } from "@/types/meeting";

/** 흐리게 깔아 둘 가짜 멤버 줄 수 (실제 데이터는 쓰지 않는다) */
const FAKE_ROWS = 4;

/**
 * 확정된 회식의 초대 미리보기 아랫부분 (Figma 05-01 변형). 확정 전에는 후보 목록(InviteCandidates)을 보여 준다.
 * 탭·멤버·투표는 참여한 사람만 볼 수 있어서, 실제 내용 대신 모양만 비슷한 가짜 줄을 흐리게 깔고
 * 그 위에 "참여하면 볼 수 있어요" 안내를 올린다.
 * 진짜 데이터를 흐리게 하는 게 아니라 아예 그리지 않으므로, 개발자 도구로 열어 봐도 내용이 없다
 */
export default function LockedPreview({ type }: { type: MeetingType }) {
  const tabs = ["멤버", type === "official" ? "일정" : "날짜", "장소", "확정"];

  return (
    <div className="relative mt-[19px]">
      {/* 흐린 배경: 탭 + 초대 카드 + 멤버 줄 모양 */}
      <div aria-hidden inert className="pointer-events-none blur-[6px] select-none">
        <div className="flex h-[49px] gap-5 border-b border-gray-100 pl-[26px]">
          {tabs.map((label, index) => (
            <span
              key={label}
              className={`flex items-center text-body font-bold ${
                index === 0 ? "border-b-2 border-gray-900 text-gray-900" : "text-gray-400"
              }`}
            >
              {label}
            </span>
          ))}
        </div>
        <div className="mx-6 mt-5 h-[72px] rounded-2xl bg-gray-50" />
        <div className="mt-7 ml-6 h-6 w-20 rounded-sm bg-gray-100" />
        <ul className="mt-2">
          {Array.from({ length: FAKE_ROWS }, (_, index) => (
            <li key={index} className="flex h-[69px] items-center px-6">
              <span className="size-[42px] shrink-0 rounded-full bg-gray-200" />
              <span className="ml-3.5 flex flex-col gap-2">
                <span className="h-4 w-16 rounded-xs bg-gray-200" />
                <span className="h-3 w-24 rounded-xs bg-gray-100" />
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* 안내 */}
      <div className="absolute inset-x-0 top-[72px] flex flex-col items-center px-6 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-white shadow-cta">
          <Image src={lockIcon} alt="" sizes="32px" draggable={false} className="size-8" />
        </span>
        <p className="mt-4 text-heading font-bold text-gray-900">참여하면 볼 수 있어요</p>
        <p className="mt-1.5 text-sub text-gray-600">
          멤버와 투표 현황은
          <br />
          회식에 참여한 사람만 볼 수 있어요
        </p>
      </div>
    </div>
  );
}
