"use client";

import { useState } from "react";

import AddressResultList from "@/components/common/AddressResultList";
import SearchFeedback from "@/components/common/SearchFeedback";
import SearchInput from "@/components/common/SearchInput";
import { useAddressSearch } from "@/hooks/useAddressSearch";
import type { Address } from "@/types/location";

import AddressCard from "./AddressCard";

/**
 * 회사 (초대받은 사람만). 초대한 사람 회사가 기본이다.
 * - 기본: "박대리님 회사" 카드 → "변경"을 누르면 다른 회사 검색
 * - 검색: 결과를 고르면 "내 회사" 카드. 맨 아래 "초대한 사람과 같은 회사예요"로 되돌리기
 * value가 null이면 초대한 사람과 같은 회사
 */
export default function OfficeField({
  value,
  onChange,
  inviter,
  searching,
  onSearchingChange,
}: {
  value: Address | null;
  onChange: (office: Address | null) => void;
  inviter: { name: string; office: Address };
  /** 검색 중인지. 하단 버튼 모양이 달라져서 부모가 들고 있는다 */
  searching: boolean;
  onSearchingChange: (searching: boolean) => void;
}) {
  // 처음부터 검색 중이면(내 정보 수정 시트) 지금 회사의 동 이름으로 미리 검색해 둔다
  const [startedSearching] = useState(searching);

  const pick = (office: Address | null) => {
    onChange(office);
    onSearchingChange(false);
  };

  if (!searching) {
    return (
      <div>
        <AddressCard
          address={value ?? inviter.office}
          label={value ? "내 회사" : `${inviter.name}님 회사`}
          onChange={() => onSearchingChange(true)}
        />
        {value && (
          <button
            type="button"
            onClick={() => pick(null)}
            className="mx-auto mt-1 block h-11 px-2 text-label text-gray-500"
          >
            초대한 사람과 같은 회사예요
          </button>
        )}
      </div>
    );
  }

  return (
    <OfficeSearch
      initialQuery={startedSearching ? (value ?? inviter.office).dong : ""}
      selectedKey={value?.addressKey}
      onPick={pick}
    />
  );
}

/** 회사 주소 검색. 검색 결과 맨 아래에 "초대한 사람과 같은 회사예요"(null 고르기) */
function OfficeSearch({
  initialQuery,
  selectedKey,
  onPick,
}: {
  initialQuery: string;
  selectedKey?: string;
  onPick: (office: Address | null) => void;
}) {
  const [query, setQuery] = useState(initialQuery);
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
      <SearchFeedback
        status={search.status}
        error={search.error}
        guide={search.guide}
        empty={search.addresses.length === 0}
      />
      <AddressResultList
        results={search.addresses}
        query={query.trim()}
        onSelect={onPick}
        selectedKey={selectedKey}
        hasNext={search.hasNext}
        onLoadMore={search.loadMore}
        footer={
          <button
            type="button"
            onClick={() => onPick(null)}
            className="h-[72px] w-full border-b border-gray-100 text-label text-gray-500"
          >
            초대한 사람과 같은 회사예요
          </button>
        }
      />
    </div>
  );
}
