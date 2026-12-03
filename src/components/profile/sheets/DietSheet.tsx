"use client";

import { useState } from "react";

import { CtaButton } from "@/components/common/BottomCta";
import BottomSheet from "@/components/common/BottomSheet";
import type { Profile } from "@/types/profile";

import DietField from "../DietField";

type DietValue = Pick<Profile, "dislikes" | "customDislike">;

/** 내 정보 수정 · 못 먹는 음식 시트 (Figma 05-15). 확인을 눌러야 바뀐다 */
export default function DietSheet({
  initial,
  onClose,
  onConfirm,
}: {
  initial: DietValue;
  onClose: () => void;
  onConfirm: (value: DietValue) => void;
}) {
  const [value, setValue] = useState(initial);

  return (
    <BottomSheet onClose={onClose} label="못 먹는 음식 변경">
      <h2 className="text-title3 text-gray-900">못 먹는 음식</h2>
      <p className="mt-1.5 text-sub text-gray-600">메뉴 고를 때 참고하도록 멤버들에게 보여요</p>
      <div className="mt-4">
        <DietField value={value} onChange={setValue} showLabel={false} />
      </div>
      <div className="mt-5 shrink-0">
        <CtaButton onClick={() => onConfirm(value)}>확인</CtaButton>
      </div>
    </BottomSheet>
  );
}
