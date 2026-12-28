import type { ReactNode } from "react";

import ChangeButton from "@/components/common/ChangeButton";

/** 설정 한 줄: 이름표 · 값 · (보조 문구) + 오른쪽 "변경" 버튼 */
export function SettingRow({
  label,
  value,
  sub,
  onChange,
  last,
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  onChange: () => void;
  /** 묶음의 마지막 줄이면 아래 선을 긋지 않는다 */
  last?: boolean;
}) {
  return (
    <div className={`flex items-center gap-3 py-4 ${last ? "" : "border-b border-gray-100"}`}>
      <div className="min-w-0 flex-1">
        <p className="text-label text-gray-500">{label}</p>
        <p className="mt-[3px] truncate text-heading font-bold text-gray-900">{value}</p>
        {sub && <p className="mt-0.5 truncate text-caption text-gray-500">{sub}</p>}
      </div>
      <ChangeButton tone="gray" onClick={onChange} aria-label={`${label} 변경`} />
    </div>
  );
}

/** 묶음 사이 회색 띠 (12px) */
export function Divider() {
  return <div className="h-3 bg-gray-100" />;
}
