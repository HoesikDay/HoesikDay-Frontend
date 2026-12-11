"use client";

import { useState } from "react";

import AddressResultList from "@/components/common/AddressResultList";
import SearchFeedback from "@/components/common/SearchFeedback";
import SearchInput from "@/components/common/SearchInput";
import { useAddressSearch } from "@/hooks/useAddressSearch";
import type { Address, HomeAddress } from "@/types/location";

import AddressCard from "./AddressCard";

/**
 * 회사 (초대받은 사람만). 초대한 사람 회사가 기본이다.
 * - 기본: "박대리님 회사" 카드 → "변경"을 누르면 다른 회사 검색
 * - 검색: 결과를 고르면 "내 회사" 카드. 맨 아래 "초대한 사람과 같은 회사예요"로 되돌리기
 * value가 null이면 초대한 사람과 같은 회사.
 * 초대한 사람 회사의 주소 키가 없으면(예전 데이터, inviter.office가 null) 처음부터 검색하고 되돌리기는 없다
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
  inviter: { name: string; office: HomeAddress | null };
  /** 검색 중인지. 하단 버튼 모양이 달라져서 부모가 들고 있는다 */
  searching: boolean;
  onSearchingChange: (searching: boolean) => void;
}) {
  const pick = (office: Address | null) => {
    onChange(office);
    onSearchingChange(false);
  };

  const sameAvailable = inviter.office !== null;
  const shown = value ?? inviter.office;

  if (!searching && shown) {
    return (
      <div>
        <AddressCard
          address={shown}
          label={value ? "내 회사" : `${inviter.name}님 회사`}
          onChange={() => onSearchingChange(true)}
        />
        {value && sameAvailable && (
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
    <div>
      {!sameAvailable && (
        <p className="mb-3 px-0.5 text-caption text-gray-500">
          {inviter.name}님 회사 주소를 찾을 수 없어요. 회사를 직접 검색해 주세요
        </p>
      )}
      <OfficeSearch selectedKey={value?.addressKey} allowSame={sameAvailable} onPick={pick} />
    </div>
  );
}

/** 회사 주소 검색. allowSame이면 검색 결과 맨 아래에 "초대한 사람과 같은 회사예요"(null 고르기) */
function OfficeSearch({
  selectedKey,
  allowSame,
  onPick,
}: {
  selectedKey?: string;
  allowSame: boolean;
  onPick: (office: Address | null) => void;
}) {
  const [query, setQuery] = useState("");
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
          allowSame && (
            <button
              type="button"
              onClick={() => onPick(null)}
              className="h-[72px] w-full border-b border-gray-100 text-label text-gray-500"
            >
              초대한 사람과 같은 회사예요
            </button>
          )
        }
      />
    </div>
  );
}
