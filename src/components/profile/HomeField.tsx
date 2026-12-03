"use client";

import { useState } from "react";

import AddressResultList from "@/components/common/AddressResultList";
import HighlightText from "@/components/common/HighlightText";
import SearchInput from "@/components/common/SearchInput";
import SegmentedTabs from "@/components/common/SegmentedTabs";
import { matches, mockStations, searchAddresses } from "@/lib/mockLocations";
import type { HomeLocation } from "@/types/profile";

import AddressCard from "./AddressCard";

export type HomeTab = HomeLocation["type"];

const tabOptions: { value: HomeTab; label: string }[] = [
  { value: "address", label: "주소로 찾기" },
  { value: "station", label: "가까운 역만" },
];

/** 역만 골랐을 때 하단 버튼 위에 보여주는 안내 */
export function StationNotice() {
  return (
    <div className="rounded-lg bg-primary-50 px-3.5 py-3 text-caption leading-[1.45]">
      <p className="font-bold text-gray-900">집에서 역까지 걸리는 시간은 포함되지 않아요.</p>
      <p className="text-gray-700">실제 시간은 예상보다 더 걸릴 수 있어요.</p>
    </div>
  );
}

/**
 * 집: "주소로 찾기 / 가까운 역만" 탭.
 * - 주소로 찾기: 검색해서 고르면 주소 카드, "변경"을 누르면 다시 검색
 * - 가까운 역만: 역 검색 목록에서 고르면 보라색으로 표시
 * 탭은 하단 버튼 상태에 쓰여서 부모가 들고 있는다
 */
export default function HomeField({
  value,
  onChange,
  tab,
  onTabChange,
  showStationHint = true,
  startWithSearch = false,
}: {
  value: HomeLocation | null;
  onChange: (home: HomeLocation) => void;
  tab: HomeTab;
  onTabChange: (tab: HomeTab) => void;
  /** 역 검색창 위 "역만 알려줘도…" 안내 (바텀시트에서는 숨김) */
  showStationHint?: boolean;
  /** 주소 카드 없이 바로 검색창부터 (내 정보 수정 시트: 이미 "변경"을 누르고 들어온 상태) */
  startWithSearch?: boolean;
}) {
  const pickedAddress = value?.type === "address" ? value.address : null;
  const pickedStation = value?.type === "station" ? value.station : null;

  // 주소를 고른 상태면 카드, 아니면 검색창
  const [searchingAddress, setSearchingAddress] = useState(startWithSearch || !pickedAddress);
  // 바로 검색할 때는 지금 주소의 동 이름으로 미리 검색해 둔다 (지금 주소는 보라색으로 보임)
  const [addressQuery, setAddressQuery] = useState(
    startWithSearch && pickedAddress ? pickedAddress.dong : "",
  );
  const [stationQuery, setStationQuery] = useState("");

  const addressKeyword = addressQuery.trim();
  const addressResults = searchAddresses(addressKeyword);

  const stationKeyword = stationQuery.trim();
  const stationResults = stationKeyword
    ? mockStations.filter((station) => matches(station.name, stationKeyword))
    : mockStations;

  return (
    <div>
      <SegmentedTabs
        options={tabOptions}
        value={tab}
        onChange={onTabChange}
        label="집 위치 찾는 방법"
      />

      {tab === "address" && pickedAddress && !searchingAddress && (
        <div className="mt-3">
          <AddressCard
            address={pickedAddress}
            onChange={() => {
              // 다시 검색할 때는 지금 주소의 동 이름으로 미리 검색해 둔다
              setAddressQuery(pickedAddress.dong);
              setSearchingAddress(true);
            }}
          />
        </div>
      )}

      {tab === "address" && (!pickedAddress || searchingAddress) && (
        <div className="mt-3">
          <SearchInput
            value={addressQuery}
            onChange={(event) => setAddressQuery(event.target.value)}
            placeholder="도로명, 건물번호, 동 이름으로 검색"
            aria-label="집 주소 검색"
          />
          {addressKeyword && addressResults.length === 0 && <NoResults />}
          {addressResults.length > 0 && (
            <AddressResultList
              results={addressResults}
              query={addressKeyword}
              selectedId={pickedAddress?.id}
              onSelect={(address) => {
                onChange({ type: "address", address });
                setSearchingAddress(false);
              }}
            />
          )}
        </div>
      )}

      {tab === "station" && (
        <div>
          {showStationHint && (
            <p className="mt-3.5 px-1 text-caption text-gray-500">
              역만 알려줘도 귀가 시간을 계산할 수 있어요
            </p>
          )}
          <div className={showStationHint ? "mt-2" : "mt-3.5"}>
            <SearchInput
              value={stationQuery}
              onChange={(event) => setStationQuery(event.target.value)}
              placeholder="역 이름 검색"
              aria-label="역 이름 검색"
            />
          </div>
          {stationResults.length === 0 ? (
            <NoResults />
          ) : (
            <ul className="mt-2">
              {stationResults.map((station) => {
                const isPicked = station.name === pickedStation?.name;
                return (
                  <li key={station.name}>
                    <button
                      type="button"
                      aria-pressed={isPicked}
                      onClick={() => onChange({ type: "station", station })}
                      className={`flex h-[52px] w-full items-center px-3 text-left text-body font-medium ${
                        isPicked ? "text-primary" : "text-gray-900"
                      }`}
                    >
                      <HighlightText text={station.name} query={stationKeyword} />
                      {station.region && (
                        <span className="ml-1 text-caption font-normal text-gray-400">
                          {station.region}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function NoResults() {
  return <p className="mt-7 text-center text-sub text-gray-500">검색 결과가 없어요</p>;
}
