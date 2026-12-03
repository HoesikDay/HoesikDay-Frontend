"use client";

import { useEffect, useRef } from "react";

/** 한 칸 높이. 5칸이 보이고 가운데 칸이 고른 값 */
export const WHEEL_ITEM_HEIGHT = 44;
export const WHEEL_VISIBLE_COUNT = 5;

/**
 * 위아래로 굴려서 고르는 휠 한 줄 (iOS 시간 선택처럼).
 * 스크롤이 칸에 딱 맞게 멈추고(scroll-snap), 가운데 온 칸이 선택된다.
 * 칸을 직접 눌러도 그 칸이 가운데로 온다.
 */
export default function WheelColumn({
  items,
  index,
  onChange,
  label,
  className = "",
}: {
  items: string[];
  index: number;
  onChange: (index: number) => void;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // 처음 열릴 때 고른 값이 가운데 오도록
  useEffect(() => {
    ref.current?.scrollTo({ top: index * WHEEL_ITEM_HEIGHT });
    // 처음 한 번만. 이후에는 사용자가 굴린 위치를 따라간다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const padding = ((WHEEL_VISIBLE_COUNT - 1) / 2) * WHEEL_ITEM_HEIGHT;

  return (
    <div
      ref={ref}
      role="listbox"
      aria-label={label}
      onScroll={(event) => {
        const next = Math.round(event.currentTarget.scrollTop / WHEEL_ITEM_HEIGHT);
        const clamped = Math.min(Math.max(next, 0), items.length - 1);
        if (clamped !== index) onChange(clamped);
      }}
      className={`relative h-[220px] snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}
      style={{ paddingBlock: padding }}
    >
      {items.map((item, itemIndex) => {
        const isSelected = itemIndex === index;
        return (
          <button
            key={item}
            type="button"
            role="option"
            aria-selected={isSelected}
            onClick={() =>
              ref.current?.scrollTo({ top: itemIndex * WHEEL_ITEM_HEIGHT, behavior: "smooth" })
            }
            className={`flex w-full snap-center items-center justify-center transition-colors ${
              isSelected
                ? "text-title3 text-gray-900"
                : "text-title2 font-medium tracking-[-0.2px] text-gray-400"
            }`}
            style={{ height: WHEEL_ITEM_HEIGHT }}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}
