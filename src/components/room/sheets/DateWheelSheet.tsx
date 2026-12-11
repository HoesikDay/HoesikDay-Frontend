"use client";

import { useState } from "react";

import BottomSheet from "@/components/common/BottomSheet";
import DialogButtons from "@/components/common/DialogButtons";
import WheelColumn, { WHEEL_ITEM_HEIGHT } from "@/components/common/WheelColumn";
import { toDateKey } from "@/components/create-meeting/format";
import { useHolidays } from "@/hooks/useHolidays";

const weekdays = ["일", "월", "화", "수", "목", "금", "토"];

/** from부터 to까지 숫자 목록 */
const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => from + index);

/** 목록 밖으로 나간 값은 가장 가까운 끝 값으로 */
const clamp = (value: number, list: number[]) =>
  Math.min(Math.max(value, list[0]), list[list.length - 1]);

/**
 * 날짜 후보 추가 휠 시트 (년 · 월 · 일).
 * 회식 만들기의 시작 시간 휠(Figma 03-16)과 같은 모양. 일 옆에 요일을 같이 보여준다.
 * 오늘 이전 날짜는 고를 수 없고, 이미 후보에 있는 날짜는 "추가"가 꺼진다
 */
export default function DateWheelSheet({
  existing,
  onClose,
  onAdd,
}: {
  /** 이미 후보에 있는 날짜 ("2026-12-10") */
  existing: string[];
  onClose: () => void;
  onAdd: (date: string) => void;
}) {
  const [today] = useState(() => new Date());
  const thisYear = today.getFullYear();
  const thisMonth = today.getMonth() + 1;

  // 처음에는 오늘. 고른 값은 숫자로 들고 있고, 목록이 바뀌면 그 안으로 맞춘다
  const [picked, setPicked] = useState({ year: thisYear, month: thisMonth, day: today.getDate() });

  // 올해와 내년까지. 올해는 이번 달부터, 이번 달은 오늘부터
  const years = [thisYear, thisYear + 1];
  const year = clamp(picked.year, years);
  const months = range(year === thisYear ? thisMonth : 1, 12);
  const month = clamp(picked.month, months);
  const lastDay = new Date(year, month, 0).getDate();
  const days = range(year === thisYear && month === thisMonth ? today.getDate() : 1, lastDay);
  const day = clamp(picked.day, days);

  const dateKey = toDateKey(new Date(year, month - 1, day));
  const alreadyAdded = existing.includes(dateKey);
  // 고른 날이 공휴일이면 이름을 알려 준다 (공휴일 API는 한 번에 366일까지라 오늘부터 1년)
  const [holidayRange] = useState(() => ({
    from: toDateKey(today),
    to: toDateKey(new Date(thisYear + 1, today.getMonth(), today.getDate() - 1)),
  }));
  const holiday = useHolidays(holidayRange.from, holidayRange.to).get(dateKey);
  const dayLabel = (value: number) =>
    `${value}일 (${weekdays[new Date(year, month - 1, value).getDay()]})`;

  return (
    <BottomSheet onClose={onClose} label="날짜 후보 추가">
      <h2 className="text-title3 text-gray-900">언제가 좋을까요?</h2>
      <p className="mt-1.5 text-sub text-gray-600">
        {alreadyAdded
          ? "이미 후보에 있는 날짜예요"
          : holiday
            ? `${holiday} · 공휴일이에요`
            : "후보에 올리면 멤버들이 투표할 수 있어요"}
      </p>

      <div className="relative mt-4 flex justify-center">
        {/* 가운데 고른 줄 표시 */}
        <span
          aria-hidden
          className="absolute inset-x-0 rounded-md bg-gray-50"
          style={{ top: WHEEL_ITEM_HEIGHT * 2, height: WHEEL_ITEM_HEIGHT }}
        />
        <WheelColumn
          label="년"
          items={years.map((value) => `${value}년`)}
          index={years.indexOf(year)}
          onChange={(index) => setPicked((current) => ({ ...current, year: years[index] }))}
          className="w-24"
        />
        {/*
          월·일 목록은 앞 칸에 따라 길이가 바뀐다 (올해는 이번 달부터, 달마다 마지막 날이 다름).
          key를 바꿔 새로 그려야 휠이 고른 값 위치로 다시 맞춰진다
        */}
        <WheelColumn
          key={`month-${year}`}
          label="월"
          items={months.map((value) => `${value}월`)}
          index={months.indexOf(month)}
          onChange={(index) => setPicked((current) => ({ ...current, month: months[index] }))}
          className="ml-1 w-20"
        />
        <WheelColumn
          key={`day-${year}-${month}`}
          label="일"
          items={days.map(dayLabel)}
          index={days.indexOf(day)}
          onChange={(index) => setPicked((current) => ({ ...current, day: days[index] }))}
          className="ml-1 w-32"
        />
      </div>

      <div className="mt-5">
        <DialogButtons
          onCancel={onClose}
          onConfirm={() => onAdd(dateKey)}
          confirmDisabled={alreadyAdded}
          confirmLabel="추가"
        />
      </div>
    </BottomSheet>
  );
}
