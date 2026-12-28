"use client";

import Image from "next/image";

import checkIcon from "@/assets/icons/check.svg";
import BottomSheet from "@/components/common/BottomSheet";
import { durationOptions, endTimeLabel } from "@/components/create-meeting/format";
import type { Duration } from "@/components/create-meeting/types";

/** 시트에서는 2차가 몇 시간인지 같이 보여준다 */
const sheetLabel = (value: Duration, label: string) =>
  value === "second" ? `${label} (4시간)` : label;

/**
 * 회식 설정 · 소요 시간 시트 (Figma 11-05).
 * 줄마다 끝나는 시간을 같이 보여주고, 누르면 바로 바뀌고 닫힌다
 */
export default function DurationSheet({
  startMinutes,
  value,
  onClose,
  onSelect,
}: {
  startMinutes: number;
  value: Duration;
  onClose: () => void;
  onSelect: (duration: Duration) => void;
}) {
  return (
    <BottomSheet onClose={onClose} label="소요 시간 변경">
      <h2 className="text-title3 text-gray-900">얼마나 있을까요?</h2>
      <p className="mt-1.5 text-sub text-gray-600">끝나는 시간으로 막차와 택시비를 계산해요</p>
      <ul className="mt-2.5" role="radiogroup" aria-label="예상 소요 시간">
        {durationOptions.map((option) => {
          const selected = option.value === value;
          return (
            <li key={option.value}>
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onSelect(option.value)}
                className="flex h-14 w-full items-center gap-2 px-1 text-left"
              >
                <span
                  className={`text-heading ${selected ? "font-bold text-primary" : "font-medium text-gray-800"}`}
                >
                  {sheetLabel(option.value, option.label)}
                </span>
                <span className="text-label font-medium text-gray-500">
                  {endTimeLabel(startMinutes, option.value)}에 끝나요
                </span>
                {selected && (
                  <Image src={checkIcon} alt="" draggable={false} className="ml-auto" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </BottomSheet>
  );
}
