"use client";

import { useState } from "react";

import BottomSheet from "@/components/common/BottomSheet";
import DialogButtons from "@/components/common/DialogButtons";
import TextInput from "@/components/common/TextInput";

/** 회식 설정 · 회식 이름 시트 (Figma 11-02). 확인을 눌러야 바뀐다 */
export default function RoomNameSheet({
  initial,
  onClose,
  onConfirm,
}: {
  initial: string;
  onClose: () => void;
  onConfirm: (name: string) => void;
}) {
  const [name, setName] = useState(initial);
  // 이름은 지울 수 없다 (빈 이름은 저장하지 않음)
  const canConfirm = name.trim().length > 0;

  return (
    <BottomSheet onClose={onClose} label="회식 이름 변경">
      <h2 className="text-title3 text-gray-900">회식 이름</h2>
      <p className="mt-1.5 text-sub text-gray-600">멤버 모두에게 보여요</p>
      <form
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (canConfirm) onConfirm(name.trim());
        }}
      >
        <TextInput
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="12월 팀 송년회"
          maxLength={30}
          aria-label="회식 이름"
          autoFocus
        />
      </form>
      <div className="mt-5">
        <DialogButtons
          onCancel={onClose}
          onConfirm={() => onConfirm(name.trim())}
          confirmDisabled={!canConfirm}
        />
      </div>
    </BottomSheet>
  );
}
