import Image from "next/image";
import type { ReactNode } from "react";

import backIcon from "@/assets/icons/back.svg";
import flashIcon from "@/assets/icons/flash.svg";
import lockIcon from "@/assets/icons/lock-small.svg";
import type { InvitePreview } from "@/lib/roomApi";

import { isInviteConfirmed } from "./inviteRoom";

/**
 * 초대 미리보기 윗부분 (Figma 05-01B · 초대장).
 * 연보라 배경 위에 "○○님이 회식에 초대했어요" → 회식 이름 → 종류·상태 이름표,
 * 그 아래 배경에 걸친 흰 티켓 카드에 시간·출발 동네·참여 인원을 보여 준다
 */
export default function InviteHeader({
  preview,
  onBack,
}: {
  preview: InvitePreview;
  onBack: () => void;
}) {
  const confirmed = isInviteConfirmed(preview);

  return (
    <header>
      {/* pb-[66px] 중 41px 만큼 아래 티켓 카드가 겹쳐 올라온다 */}
      <div className="bg-[#f4f1ff] pb-[66px]">
        <div className="flex h-[52px] items-center pl-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로 가기"
            className="flex size-11 items-center justify-center"
          >
            <Image src={backIcon} alt="" draggable={false} />
          </button>
        </div>

        <div className="flex flex-col items-start gap-2.5 px-6 pt-1.5">
          <div className="flex max-w-full items-center gap-2">
            <span className="flex size-[26px] shrink-0 items-center justify-center rounded-full bg-primary text-small leading-[1.4] font-bold text-white">
              {preview.hostName.slice(0, 1)}
            </span>
            <p className="min-w-0 truncate text-sub leading-[1.4] font-medium text-gray-700">
              {preview.hostName}님이 회식에 초대했어요
            </p>
          </div>

          <h1 className="text-[30px] leading-[1.2] font-black tracking-[-1px] break-keep text-gray-900">
            {preview.title}
          </h1>

          <div className="flex gap-1.5">
            <Chip>
              {preview.type === "OFFICIAL" ? (
                <span className="font-bold text-gray-700">공식 회식</span>
              ) : (
                <>
                  <Image src={flashIcon} alt="" draggable={false} />
                  <span className="font-bold text-gray-700">번개</span>
                </>
              )}
            </Chip>
            <Chip>
              <span className="font-medium text-primary">{confirmed ? "확정" : "투표 중"}</span>
            </Chip>
          </div>
        </div>
      </div>

      {/* 티켓 카드 */}
      <div className="relative mx-5 -mt-[41px] rounded-xl bg-white shadow-[0_8px_24px_#1a1f2914,0_1px_2px_#1a1f290f]">
        <dl className="flex gap-4 px-5 pt-4 pb-3.5 leading-[1.4]">
          <InfoItem label="시간" value={`${preview.startTime} – ${preview.endTime}`} />
          <InfoItem label="출발" value={preview.hostOfficeArea} />
        </dl>
        <div className="px-4">
          <div className="border-t-[1.5px] border-dashed border-gray-200" />
        </div>
        <div className="flex items-center justify-between gap-3 px-5 pt-3 pb-3.5 leading-[1.4]">
          <p className="shrink-0 text-label leading-[1.4] text-gray-700">
            <b className="font-bold text-gray-900">{preview.memberCount}명</b> 참여 중
          </p>
          <p className="flex min-w-0 items-center gap-1 text-small leading-[1.4] text-gray-500">
            <Image src={lockIcon} alt="" draggable={false} className="shrink-0" />
            <span className="truncate">멤버는 참여 후에 볼 수 있어요</span>
          </p>
        </div>
      </div>
    </header>
  );
}

/** 연보라 배경 위 흰 이름표 */
function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="flex items-center gap-[3px] rounded-[6px] bg-white px-2.5 py-[5px] text-caption leading-[1.4]">
      {children}
    </span>
  );
}

/** "시간 / 19:30 – 22:30" */
function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <dt className="text-small leading-[1.4] font-medium text-gray-500">{label}</dt>
      <dd className="truncate text-body leading-[1.4] font-bold text-gray-900">{value}</dd>
    </div>
  );
}
