"use client";

import { useState } from "react";

import BottomSheet from "@/components/common/BottomSheet";
import DialogButtons from "@/components/common/DialogButtons";
import TextInput from "@/components/common/TextInput";

/** 내 정보 수정 · 이름 시트 (Figma 05-12). 확인을 눌러야 바뀐다 */
export default function NameSheet({
  initial,
  onClose,
  onConfirm,
}: {
  initial: string;
  onClose: () => void;
  onConfirm: (name: string) => void;
}) {
  const [name, setName] = useState(initial);
  const canConfirm = name.trim().length > 0;

  return (
    <BottomSheet onClose={onClose} label="이름 변경">
      <h2 className="text-title3 text-gray-900">이름</h2>
      <p className="mt-1.5 text-sub text-gray-600">멤버들에게 이렇게 보여요</p>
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
          placeholder="예) 김대리"
          maxLength={20}
          aria-label="이름"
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
