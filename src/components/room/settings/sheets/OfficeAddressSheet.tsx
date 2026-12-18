"use client";

import { useState } from "react";

import AddressResultList from "@/components/common/AddressResultList";
import BottomSheet from "@/components/common/BottomSheet";
import SearchFeedback from "@/components/common/SearchFeedback";
import SearchInput from "@/components/common/SearchInput";
import { useAddressSearch } from "@/hooks/useAddressSearch";
import type { Address } from "@/types/location";

/**
 * 회사 주소 시트 (Figma 11-03). 회식 설정의 회식 회사, 멤버 탭 내 정보의 "이 회식 출발 회사"에서 같이 쓴다.
 * 빈 검색창으로 시작하고, 지금 주소가 결과에 있으면 보라색으로 표시한다.
 * 결과를 누르면 바로 바뀌고 닫힌다
 */
export default function OfficeAddressSheet({
  title = "회사 주소",
  currentKey,
  onClose,
  onSelect,
}: {
  /** 시트 제목 */
  title?: string;
  /** 지금 회사의 주소 키 (모르면 null) */
  currentKey: string | null;
  onClose: () => void;
  onSelect: (address: Address) => void;
}) {
  const [query, setQuery] = useState("");
  const search = useAddressSearch(query);

  return (
    <BottomSheet onClose={onClose} label={`${title} 변경`} fullHeight>
      <h2 className="text-title3 text-gray-900">{title}</h2>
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
        selectedKey={currentKey ?? undefined}
        hasNext={search.hasNext}
        onLoadMore={search.loadMore}
      />
    </BottomSheet>
  );
}
