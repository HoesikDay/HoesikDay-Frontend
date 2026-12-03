"use client";

import { useState } from "react";

import BottomSheet from "@/components/common/BottomSheet";
import type { HomeLocation } from "@/types/profile";

import HomeField, { type HomeTab } from "../HomeField";

/** 내 정보 수정 · 집 시트 (Figma 05-14). 주소나 역을 고르면 바로 바뀌고 닫힌다 */
export default function HomeSheet({
  initial,
  onClose,
  onConfirm,
}: {
  initial: HomeLocation | null;
  onClose: () => void;
  onConfirm: (home: HomeLocation) => void;
}) {
  const [tab, setTab] = useState<HomeTab>(initial?.type ?? "address");

  return (
    <BottomSheet onClose={onClose} label="집 위치 변경" fullHeight>
      <h2 className="text-title3 text-gray-900">집은 어디쯤인가요?</h2>
      <p className="mt-1.5 text-sub text-gray-600">
        정확한 주소는 <b className="font-bold">나만</b> 볼 수 있어요
      </p>
      <div className="mt-3.5">
        <HomeField
          value={initial}
          onChange={onConfirm}
          tab={tab}
          onTabChange={setTab}
          showStationHint={false}
          startWithSearch
        />
      </div>
    </BottomSheet>
  );
}
