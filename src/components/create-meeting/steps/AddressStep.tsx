"use client";

import { useState } from "react";

import AddressResultList from "@/components/common/AddressResultList";
import ChangeButton from "@/components/common/ChangeButton";
import SearchFeedback from "@/components/common/SearchFeedback";
import SearchInput from "@/components/common/SearchInput";
import { useAddressSearch } from "@/hooks/useAddressSearch";
import { addressDetail } from "@/types/location";

import type { CompanyAddress } from "../types";

const searchHints = [
  { label: "도로명 + 건물번호", example: "국회대로70길 19" },
  { label: "도로명", example: "국회대로70길" },
  { label: "동 이름", example: "여의도동" },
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
  if (address) {
    return (
      <div>
        <p className="text-caption font-medium text-gray-600">회사 주소</p>
        <div className="mt-2 flex items-center rounded-xl bg-surface-box py-[17px] pr-3.5 pl-[18px]">
          <div className="min-w-0 flex-1">
            <p className="truncate text-heading font-bold text-gray-900">{address.roadAddress}</p>
            <p className="mt-0.5 truncate text-caption text-gray-500">{addressDetail(address)}</p>
          </div>
          <ChangeButton tone="white" className="ml-3" onClick={() => onChange(null)} />
        </div>
      </div>
    );
  }

  return <AddressSearch onSelect={onChange} />;
}

function AddressSearch({ onSelect }: { onSelect: (address: CompanyAddress) => void }) {
  const [query, setQuery] = useState("");
  const keyword = query.trim();
  const search = useAddressSearch(query);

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

      <SearchFeedback
        status={search.status}
        error={search.error}
        guide={search.guide}
        empty={search.addresses.length === 0}
        className="mt-[60px]"
        emptyMessage={
          <>
            <p className="text-body font-bold text-gray-800">‘{keyword}’ 검색 결과가 없어요</p>
            <p className="mt-1 text-label text-gray-500">도로명과 건물번호 사이를 띄어 써 보세요</p>
          </>
        }
      />

      {search.addresses.length > 0 && (
        <AddressResultList
          results={search.addresses}
          query={keyword}
          onSelect={onSelect}
          hasNext={search.hasNext}
          onLoadMore={search.loadMore}
        />
      )}
    </div>
  );
}
