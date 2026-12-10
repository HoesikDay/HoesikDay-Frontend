"use client";

import { useState } from "react";

import AddressResultList from "@/components/common/AddressResultList";
import BottomSheet from "@/components/common/BottomSheet";
import SearchFeedback from "@/components/common/SearchFeedback";
import SearchInput from "@/components/common/SearchInput";
import { useAddressSearch } from "@/hooks/useAddressSearch";
import type { Address } from "@/types/location";

/**
 * 회식 설정 · 회사 주소 시트 (Figma 11-03).
 * 지금 회사 주소의 도로명으로 미리 검색해 두고, 지금 주소는 보라색으로 표시한다.
 * 결과를 누르면 바로 바뀌고 닫힌다
 */
export default function OfficeAddressSheet({
  initial,
  onClose,
  onSelect,
}: {
  initial: Address;
  onClose: () => void;
  onSelect: (address: Address) => void;
}) {
  // "서울특별시 강남구 테헤란로 152" → "테헤란로" (도로명만 남겨서 근처 주소가 같이 나오게)
  const [query, setQuery] = useState(() => initial.roadAddress.split(" ").at(-2) ?? initial.dong);
  const search = useAddressSearch(query);

  return (
    <BottomSheet onClose={onClose} label="회사 주소 변경" fullHeight>
      <h2 className="text-title3 text-gray-900">회사 주소</h2>
      <p className="mt-1.5 text-sub text-gray-600">회사에서 회식 장소까지 걸리는 시간을 계산해요</p>
      <div className="mt-[15px]">
        <SearchInput
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="도로명, 건물번호, 동 이름으로 검색"
          aria-label="회사 주소 검색"
          autoFocus
        />
      </div>
      <SearchFeedback
        status={search.status}
        error={search.error}
        guide={search.guide}
        empty={search.addresses.length === 0}
      />
      <AddressResultList
        results={search.addresses}
        query={query.trim()}
        onSelect={onSelect}
        selectedKey={initial.addressKey}
        hasNext={search.hasNext}
        onLoadMore={search.loadMore}
      />
    </BottomSheet>
  );
}
