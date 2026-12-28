import { useHolidays } from "@/hooks/useHolidays";

import { formatDateChip, toDateKey } from "../format";

const weekdayLabels = ["일", "월", "화", "수", "목", "금", "토"];

/** 오늘부터 며칠 뒤까지 고를 수 있는지 (Figma: 11/26 → 1/27) */
const SELECTABLE_DAYS = 62;

interface CalendarMonth {
  year: number;
  /** 0 = 1월 */
  month: number;
  /** 달력 칸. 1일 앞의 빈칸은 null */
  cells: (Date | null)[];
}

/** 오늘이 있는 달부터 마지막으로 고를 수 있는 날이 있는 달까지 */
function buildMonths(today: Date, lastDay: Date): CalendarMonth[] {
  const months: CalendarMonth[] = [];
  const cursor = new Date(today.getFullYear(), today.getMonth(), 1);

  while (cursor <= lastDay) {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (Date | null)[] = Array(cursor.getDay()).fill(null);
    for (let day = 1; day <= daysInMonth; day += 1) cells.push(new Date(year, month, day));
    months.push({ year, month, cells });
    cursor.setMonth(month + 1);
  }
  return months;
}

/**
 * 5단계: 후보 날짜. 여러 날을 고를 수 있는 달력.
 * 지난 날·너무 먼 날은 흐리게, 일요일·공휴일은 빨강, 오늘은 아래 점
 */
export default function DateStep({
  dates,
  onChange,
}: {
  dates: string[];
  onChange: (dates: string[]) => void;
}) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const lastDay = new Date(today);
  lastDay.setDate(today.getDate() + SELECTABLE_DAYS);
  const todayKey = toDateKey(today);
  const holidays = useHolidays(todayKey, toDateKey(lastDay));
  const selected = new Set(dates);

  const toggle = (key: string) => {
    const next = selected.has(key) ? dates.filter((date) => date !== key) : [...dates, key];
    // "2026-12-03" 형식이라 글자 순 정렬 = 날짜 순 정렬
    onChange(next.sort());
  };

  return (
    <div>
      <div className="grid grid-cols-7 text-center text-caption text-gray-400" aria-hidden>
        {weekdayLabels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>

      {buildMonths(today, lastDay).map(({ year, month, cells }) => (
        <section key={`${year}-${month}`} className="mt-4">
          <h2 className="px-1 text-sub font-bold text-gray-800">
            {year === today.getFullYear() ? `${month + 1}월` : `${year}년 ${month + 1}월`}
          </h2>
          <div className="mt-2.5 grid grid-cols-7">
            {cells.map((date, index) => {
              if (!date) return <span key={`blank-${index}`} />;

              const key = toDateKey(date);
              const isDisabled = date < today || date > lastDay;
              const isSelected = selected.has(key);
              const isToday = key === todayKey;
              const isSunday = date.getDay() === 0;
              const holiday = holidays.get(key);

              let textColor = "text-gray-800";
              if (isDisabled) textColor = "text-gray-200";
              else if (isSelected) textColor = "text-white";
              else if (isSunday || holiday) textColor = "text-sunday";

              return (
                <button
                  key={key}
                  type="button"
                  disabled={isDisabled}
                  aria-pressed={isSelected}
                  aria-label={`${month + 1}월 ${date.getDate()}일${isToday ? " 오늘" : ""}${holiday ? ` ${holiday}` : ""}`}
                  onClick={() => toggle(key)}
                  className="flex h-12 items-center justify-center"
                >
                  <span
                    className={`relative flex size-11 items-center justify-center rounded-full text-body transition-colors ${textColor} ${
                      isSelected ? "bg-primary font-bold" : "font-medium"
                    }`}
                  >
                    {date.getDate()}
                    {isToday && !isSelected && (
                      <span className="absolute bottom-[5px] size-1 rounded-full bg-gray-400" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}

      {dates.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="고른 날짜">
          {dates.map((date) => (
            <li
              key={date}
              className="flex h-6 items-center rounded-xs bg-surface-tag px-2 text-caption font-medium text-tag"
            >
              {formatDateChip(date)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
