import AmountInput from "@/components/common/AmountInput";
import SelectChip from "@/components/common/SelectChip";
import { Field } from "@/components/common/TextInput";

import { durationOptions, endTimeLabel, formatKoreanTime } from "../format";
import type { Duration } from "../types";

/**
 * 6단계: 시작 시간 · 예상 소요 시간 · (공식 회식만) 1인당 예산.
 * 시작 시간 칸을 누르면 휠 시트가 열린다
 */
export default function TimeStep({
  startMinutes,
  duration,
  budget,
  showBudget,
  onTimeClick,
  onDurationChange,
  onBudgetChange,
}: {
  startMinutes: number;
  duration: Duration;
  budget: number | null;
  showBudget: boolean;
  onTimeClick: () => void;
  onDurationChange: (duration: Duration) => void;
  onBudgetChange: (budget: number | null) => void;
}) {
  return (
    <div className="flex flex-col gap-[18px]">
      <Field label="시작 시간">
        <button
          type="button"
          onClick={onTimeClick}
          className="flex h-14 w-full items-center justify-between rounded-lg border border-gray-200 bg-white px-[17px]"
        >
          <span className="text-heading font-bold text-gray-900">
            {formatKoreanTime(startMinutes)}
          </span>
          <span className="text-caption font-medium text-gray-500">
            {endTimeLabel(startMinutes, duration)}에 끝나요 · 변경
          </span>
        </button>
      </Field>

      <Field label="예상 소요 시간">
        <div className="flex flex-wrap gap-2">
          {durationOptions.map((option) => (
            <SelectChip
              key={option.value}
              selected={option.value === duration}
              onClick={() => onDurationChange(option.value)}
            >
              {option.label}
            </SelectChip>
          ))}
        </div>
      </Field>

      {showBudget && (
        <Field label="1인당 예산 (선택)" htmlFor="budget">
          <AmountInput
            id="budget"
            value={budget}
            onChange={onBudgetChange}
            placeholder="50,000원"
          />
        </Field>
      )}
    </div>
  );
}
