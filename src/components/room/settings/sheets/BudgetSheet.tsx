"use client";

import { useState } from "react";

import AmountInput from "@/components/common/AmountInput";
import BottomSheet from "@/components/common/BottomSheet";
import DialogButtons from "@/components/common/DialogButtons";

/** 회식 설정 · 1인 예산 시트 (Figma 11-06). 비우고 확인하면 예산 없이 진행 */
export default function BudgetSheet({
  initial,
  onClose,
  onConfirm,
}: {
  initial: number | null;
  onClose: () => void;
  onConfirm: (budget: number | null) => void;
}) {
  const [budget, setBudget] = useState(initial);

  return (
    <BottomSheet onClose={onClose} label="1인 예산 변경">
      <h2 className="text-title3 text-gray-900">1인 예산</h2>
      <p className="mt-1.5 text-sub text-gray-600">비워두면 예산 없이 진행해요</p>
      <form
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          onConfirm(budget);
        }}
      >
        <AmountInput value={budget} onChange={setBudget} placeholder="50,000원" />
      </form>
      <div className="mt-5">
        <DialogButtons onCancel={onClose} onConfirm={() => onConfirm(budget)} />
      </div>
    </BottomSheet>
  );
}
