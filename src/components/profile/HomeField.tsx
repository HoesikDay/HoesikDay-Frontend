"use client";

import { useRef, useState } from "react";

import AddressResultList from "@/components/common/AddressResultList";
import HighlightText from "@/components/common/HighlightText";
import SearchFeedback from "@/components/common/SearchFeedback";
import SearchInput from "@/components/common/SearchInput";
import SegmentedTabs from "@/components/common/SegmentedTabs";
import { useAddressSearch } from "@/hooks/useAddressSearch";
import { useStationSearch } from "@/hooks/useStationSearch";
import { getNearestStation } from "@/lib/locationApi";
import {
  roadName,
  stationDetail,
  stationLabel,
  type Address,
  type Station,
} from "@/types/location";
import type { HomeLocation } from "@/types/profile";

import AddressCard from "./AddressCard";
import PickedCard from "./PickedCard";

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
 * - 주소로 찾기: 검색해서 고르면 가까운 역을 불러온 뒤 주소 카드, "변경"을 누르면 다시 검색
 * - 가까운 역만: 역 이름을 검색해서 고르면 역 카드, "변경"을 누르면 다시 검색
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
  /** 카드 없이 바로 검색창부터 (내 정보 수정 시트: 이미 "변경"을 누르고 들어온 상태) */
  startWithSearch?: boolean;
}) {
  const pickedHome = value?.type === "address" ? value : null;
  const pickedStation = value?.type === "station" ? value.station : null;

  // 고른 상태면 카드, 아니면 검색창
  const [searchingAddress, setSearchingAddress] = useState(startWithSearch || !pickedHome);
  const [searchingStation, setSearchingStation] = useState(startWithSearch || !pickedStation);

  return (
    <div>
      <SegmentedTabs
        options={tabOptions}
        value={tab}
        onChange={onTabChange}
        label="집 위치 찾는 방법"
      />

      {tab === "address" && pickedHome && !searchingAddress && (
        <div className="mt-3">
          <AddressCard
            address={pickedHome.address}
            nearestStation={pickedHome.nearestStation}
            onChange={() => setSearchingAddress(true)}
          />
        </div>
      )}

      {tab === "address" && (!pickedHome || searchingAddress) && (
        <HomeAddressSearch
          // 다시 검색할 때는 지금 주소의 동 이름(모르면 도로명)으로 미리 검색해 둔다 (지금 주소는 보라색으로 보임)
          initialQuery={pickedHome ? (pickedHome.address.dong ?? roadName(pickedHome.address)) : ""}
          selectedKey={pickedHome?.address.addressKey}
          onPick={(home) => {
            onChange(home);
            setSearchingAddress(false);
          }}
        />
      )}

      {tab === "station" && pickedStation && !searchingStation && (
        <div className="mt-3">
          <PickedCard
            title={stationLabel(pickedStation)}
            detail={stationDetail(pickedStation)}
            onChange={() => setSearchingStation(true)}
          />
        </div>
      )}

      {tab === "station" && (!pickedStation || searchingStation) && (
        <StationSearch
          picked={pickedStation}
          showHint={showStationHint}
          onPick={(station) => {
            onChange({ type: "station", station });
            setSearchingStation(false);
          }}
        />
      )}
    </div>
  );
}

/**
 * 집 주소 검색. 결과를 고르면 그 주소의 가까운 역을 한 번 불러온 뒤 onPick.
 * 가까운 역을 못 불러와도(10km 안에 없음, 서버 오류) 주소는 그대로 고른다
 */
function HomeAddressSearch({
  initialQuery,
  selectedKey,
  onPick,
}: {
  initialQuery: string;
  selectedKey?: string;
  onPick: (home: Extract<HomeLocation, { type: "address" }>) => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  const search = useAddressSearch(query);

  // 가까운 역을 불러오는 중인 주소. 그동안 보라색으로 먼저 표시한다
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  // 응답을 기다리는 사이 다른 주소를 누르면 마지막으로 누른 주소만 반영한다
  const latestKey = useRef<string | null>(null);

  const pick = async (address: Address) => {
    latestKey.current = address.addressKey;
    setPendingKey(address.addressKey);
    const nearestStation = await getNearestStation(address.addressKey).catch(() => null);
    if (latestKey.current !== address.addressKey) return;
    setPendingKey(null);
    onPick({ type: "address", address, nearestStation });
  };

  return (
    <div className="mt-3">
      <SearchInput
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="도로명, 건물번호, 동 이름으로 검색"
        aria-label="집 주소 검색"
      />
      <SearchFeedback
        status={search.status}
        error={search.error}
        guide={search.guide}
        empty={search.addresses.length === 0}
        className="mt-7"
      />
      {search.addresses.length > 0 && (
        <AddressResultList
          results={search.addresses}
          query={query.trim()}
          selectedKey={pendingKey ?? selectedKey}
          onSelect={pick}
          hasNext={search.hasNext}
          onLoadMore={search.loadMore}
        />
      )}
    </div>
  );
}

/** 집 근처역 검색. 다시 검색할 때는 지금 고른 역 이름으로 미리 검색해 둔다 (지금 역은 보라색으로 보임) */
function StationSearch({
  picked,
  showHint,
  onPick,
}: {
  picked: Station | null;
  showHint: boolean;
  onPick: (station: Station) => void;
}) {
  const [query, setQuery] = useState(picked?.name ?? "");
  const keyword = query.trim();
  const search = useStationSearch(query);

  return (
    <div>
      {showHint && (
        <p className="mt-3.5 px-1 text-caption text-gray-500">
          역만 알려줘도 귀가 시간을 계산할 수 있어요
        </p>
      )}
      <div className={showHint ? "mt-2" : "mt-3.5"}>
        <SearchInput
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="역 이름 검색"
          aria-label="역 이름 검색"
        />
      </div>
      <SearchFeedback
        status={search.status}
        error={search.error}
        empty={search.stations.length === 0}
        className="mt-7"
      />
      {search.stations.length > 0 && (
        <ul className="mt-2">
          {search.stations.map((station) => {
            const isPicked = station.stationId === picked?.stationId;
            return (
              <li key={station.stationId}>
                <button
                  type="button"
                  aria-pressed={isPicked}
                  onClick={() => onPick(station)}
                  className={`flex h-[52px] w-full items-center px-3 text-left text-body font-medium ${
                    isPicked ? "text-primary" : "text-gray-900"
                  }`}
                >
                  <HighlightText text={stationLabel(station)} query={keyword} />
                  {/* 서울이 아닌 역만 지역을 붙인다 (같은 이름의 역 구분) */}
                  {station.region !== "SEOUL" && (
                    <span className="ml-1 text-caption font-normal text-gray-400">
                      {station.regionLabel}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
