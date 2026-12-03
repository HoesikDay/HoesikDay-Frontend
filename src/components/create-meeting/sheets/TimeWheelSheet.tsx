"use client";

import { useState } from "react";

import BottomSheet from "@/components/common/BottomSheet";
import WheelColumn, { WHEEL_ITEM_HEIGHT } from "@/components/common/WheelColumn";

import { endTimeLabel } from "../format";
import type { Duration } from "../types";

const meridiems = ["오전", "오후"];
const hours = Array.from({ length: 12 }, (_, index) => String(index + 1)); // 1 ~ 12
const minutes = ["00", "10", "20", "30", "40", "50"];

/** 1170(오후 7:30) → { 오후, 7시, 30분 }의 각 칸 번호 */
function toIndexes(total: number) {
  const hour24 = Math.floor(total / 60);
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return {
    meridiem: hour24 < 12 ? 0 : 1,
    hour: hour12 - 1,
    minute: Math.floor((total % 60) / 10),
  };
}

function toMinutes(meridiem: number, hour: number, minute: number) {
  const hour12 = hour + 1;
  const hour24 = (hour12 % 12) + (meridiem === 1 ? 12 : 0);
  return hour24 * 60 + minute * 10;
}

/** 시작 시간 휠 시트 (Figma 03-16). 확인을 눌러야 반영된다 */
export default function TimeWheelSheet({
  startMinutes,
  duration,
  onClose,
  onConfirm,
}: {
  startMinutes: number;
  duration: Duration;
  onClose: () => void;
  onConfirm: (minutes: number) => void;
}) {
  const [indexes, setIndexes] = useState(() => toIndexes(startMinutes));
  const picked = toMinutes(indexes.meridiem, indexes.hour, indexes.minute);

  return (
    <BottomSheet onClose={onClose} label="시작 시간 고르기">
      <h2 className="text-title3 text-gray-900">몇 시에 시작할까요?</h2>
      <p className="mt-1.5 text-sub text-gray-600">
        {endTimeLabel(picked, duration)}에 끝나요 · 막차 계산에 써요
      </p>

      <div className="relative mt-4 flex justify-center">
        {/* 가운데 고른 줄 표시 */}
        <span
          aria-hidden
          className="absolute inset-x-0 rounded-md bg-gray-50"
          style={{ top: WHEEL_ITEM_HEIGHT * 2, height: WHEEL_ITEM_HEIGHT }}
        />
        <WheelColumn
          label="오전 오후"
          items={meridiems}
          index={indexes.meridiem}
          onChange={(meridiem) => setIndexes((current) => ({ ...current, meridiem }))}
          className="w-20"
        />
        <WheelColumn
          label="시"
          items={hours}
          index={indexes.hour}
          onChange={(hour) => setIndexes((current) => ({ ...current, hour }))}
          className="ml-2 w-20"
        />
        <span
          aria-hidden
          className="relative flex w-6 items-center justify-center text-title2 text-gray-900"
        >
          :
        </span>
        <WheelColumn
          label="분"
          items={minutes}
          index={indexes.minute}
          onChange={(minute) => setIndexes((current) => ({ ...current, minute }))}
          className="w-20"
        />
      </div>

      <div className="mt-5 flex shrink-0 gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="h-14 flex-1 rounded-xl bg-gray-100 text-heading font-bold text-gray-800"
        >
          취소
        </button>
        <button
          type="button"
          onClick={() => onConfirm(picked)}
          className="h-14 flex-1 rounded-xl bg-primary text-heading font-bold text-white"
        >
          확인
        </button>
      </div>
    </BottomSheet>
  );
}
