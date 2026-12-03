import type { ReactNode } from "react";

import type { Address } from "@/types/location";

import HighlightText from "./HighlightText";

/**
 * 주소 검색 결과 목록 (높이 72px 줄).
 * 도로명(검색어 보라색) + 법정동 배지 · 동 · 가까운 역
 */
export default function AddressResultList({
  results,
  query,
  onSelect,
  selectedId,
  footer,
}: {
  results: Address[];
  query: string;
  onSelect: (address: Address) => void;
  /** 지금 골라져 있는 주소. 도로명 전체가 보라색 */
  selectedId?: string;
  /** 목록 맨 아래에 붙일 줄 (예: "초대한 사람과 같은 회사예요") */
  footer?: ReactNode;
}) {
  return (
    <ul className="mt-2">
      {results.map((item) => (
        <li key={item.id}>
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="block h-[72px] w-full border-b border-gray-100 px-1.5 pt-3 text-left"
          >
            <span
              className={`block truncate text-body font-bold ${
                item.id === selectedId ? "text-primary" : "text-gray-900"
              }`}
            >
              <HighlightText text={item.road} query={query} />
            </span>
            <span className="mt-0.5 flex items-center gap-1.5 text-caption text-gray-500">
              <span className="flex h-[18px] items-center rounded-xs border border-gray-300 px-1 text-[11px] font-bold text-gray-600">
                법정동
              </span>
              {item.dong} · {item.walk}
            </span>
          </button>
        </li>
      ))}
      {footer && <li>{footer}</li>}
    </ul>
  );
}
