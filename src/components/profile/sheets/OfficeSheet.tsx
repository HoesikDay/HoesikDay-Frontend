"use client";

import { useState } from "react";

import BottomSheet from "@/components/common/BottomSheet";
import type { Address, HomeAddress } from "@/types/location";

import OfficeField from "../OfficeField";

/**
 * 내 정보 수정 · 회사 시트 (Figma 05-13).
 * "변경" → 검색에서 고르거나 "초대한 사람과 같은 회사예요"를 누르면 바로 바뀌고 닫힌다
 */
export default function OfficeSheet({
  initial,
  inviter,
  onClose,
  onConfirm,
}: {
  initial: Address | null;
  inviter: { name: string; office: HomeAddress | null };
  onClose: () => void;
  onConfirm: (office: Address | null) => void;
}) {
  // 내 정보 수정에서 이미 "변경"을 누르고 들어왔으니 카드 없이 바로 검색부터
  const [searching, setSearching] = useState(true);

  return (
    <BottomSheet onClose={onClose} label="회사 변경" fullHeight>
      <h2 className="text-title3 text-gray-900">회사</h2>
      <p className="mt-1.5 text-sub text-gray-600">회사에서 회식 장소까지 걸리는 시간을 계산해요</p>
      <div className="mt-5">
        <OfficeField
          value={initial}
          onChange={onConfirm}
          inviter={inviter}
          searching={searching}
          onSearchingChange={setSearching}
        />
      </div>
    </BottomSheet>
  );
}
