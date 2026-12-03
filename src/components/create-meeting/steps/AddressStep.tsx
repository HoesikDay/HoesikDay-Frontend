"use client";

import { useState } from "react";

import HighlightText from "@/components/common/HighlightText";
import SearchInput from "@/components/common/SearchInput";

import { matches, mockAddresses } from "../mockData";
import type { CompanyAddress } from "../types";

const searchHints = [
  { label: "도로명 + 건물번호", example: "테헤란로 80-14" },
  { label: "도로명", example: "양화로" },
  { label: "동 이름", example: "정자동" },
];

/**
 * 3단계: 회사 주소.
 * 검색 전(예시 안내) → 검색 결과 / 결과 없음 → 고르면 선택된 주소 카드
 */
export default function AddressStep({
  address,
  onChange,
}: {
  address: CompanyAddress | null;
  onChange: (address: CompanyAddress | null) => void;
}) {
  const [query, setQuery] = useState("");

  if (address) {
    return (
      <div>
        <p className="text-caption font-medium text-gray-600">회사 주소</p>
        <div className="mt-2 flex items-center rounded-xl bg-surface-box py-[17px] pr-3.5 pl-[18px]">
          <div className="min-w-0 flex-1">
            <p className="truncate text-heading font-bold text-gray-900">{address.road}</p>
            <p className="mt-0.5 text-caption text-gray-500">
              {address.dong} · {address.walk}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="ml-3 h-[34px] shrink-0 rounded-sm bg-white px-3 text-label font-bold text-gray-700 shadow-[0_0_0_1px_rgb(0_0_0/0.04)]"
          >
            변경
          </button>
        </div>
      </div>
    );
  }

  const keyword = query.trim();
  const results = mockAddresses.filter(
    (item) => matches(item.road, keyword) || matches(item.dong, keyword),
  );

  return (
    <div>
      <SearchInput
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="도로명, 건물번호, 동 이름으로 검색"
        aria-label="회사 주소 검색"
        autoFocus
      />

      {!keyword && (
        <div className="mt-6">
          <p className="text-caption font-medium text-gray-500">이렇게 검색해 보세요</p>
          <ul className="mt-3 flex flex-col gap-2.5">
            {searchHints.map((hint) => (
              <li key={hint.label} className="flex items-center text-label">
                <span className="w-[120px] shrink-0 text-gray-600">{hint.label}</span>
                <button
                  type="button"
                  onClick={() => setQuery(hint.example)}
                  className="font-bold text-primary"
                >
                  {hint.example}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {keyword && results.length === 0 && (
        <div className="mt-[60px] text-center">
          <p className="text-body font-bold text-gray-800">‘{keyword}’ 검색 결과가 없어요</p>
          <p className="mt-1 text-label text-gray-500">도로명과 건물번호 사이를 띄어 써 보세요</p>
        </div>
      )}

      {results.length > 0 && (
        <ul className="mt-2">
          {results.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onChange(item)}
                className="block h-[72px] w-full border-b border-gray-100 px-1.5 pt-3 text-left"
              >
                <span className="block truncate text-body font-bold text-gray-900">
                  <HighlightText text={item.road} query={keyword} />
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
        </ul>
      )}
    </div>
  );
}
