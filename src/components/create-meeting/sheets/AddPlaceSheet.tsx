"use client";

import Image from "next/image";
import { useState } from "react";

import chevronRight from "@/assets/icons/chevron-right.svg";
import BottomSheet from "@/components/common/BottomSheet";
import { CtaButton } from "@/components/common/BottomCta";
import HighlightText from "@/components/common/HighlightText";
import LoadMoreTrigger from "@/components/common/LoadMoreTrigger";
import SearchFeedback from "@/components/common/SearchFeedback";
import SearchInput from "@/components/common/SearchInput";
import SelectChip from "@/components/common/SelectChip";
import TextInput, { Field } from "@/components/common/TextInput";
import { useRestaurantSearch } from "@/hooks/useRestaurantSearch";
import { useStationSearch } from "@/hooks/useStationSearch";
import { stationLabel, type Station } from "@/types/location";

import { formatDistance } from "../format";
import { placeCategories, type Place, type PlaceCategory } from "../types";

/** 시트 안에서 보여주는 화면 */
type Mode = "search" | "manual" | "station";

/** "역삼역 · 회사에서 140m". 모르는 값은 뺀다 */
const placeLocation = ({ station, distanceMeters }: Place) =>
  [station, distanceMeters !== undefined && `회사에서 ${formatDistance(distanceMeters)}`]
    .filter(Boolean)
    .join(" · ");

/**
 * 장소 후보 추가 시트 (Figma 03-07 ~ 03-11).
 * - search: 가게 이름 검색 → 고른 가게 확인 → 후보 올리기
 * - manual: 찾는 가게가 없을 때 직접 입력
 * - station: 직접 입력 중 "가까운 역"을 누르면 역 검색
 */
export default function AddPlaceSheet({
  officeAddressKey,
  added,
  onClose,
  onAdd,
}: {
  /** 회사 주소의 addressKey. 이 회사에서 가까운 가게부터 보여준다 */
  officeAddressKey: string;
  /** 이미 후보로 올린 장소. 검색 결과에서 다시 고르지 못하게 한다 */
  added: Place[];
  onClose: () => void;
  onAdd: (place: Place) => void;
}) {
  const [mode, setMode] = useState<Mode>("search");

  // 검색으로 찾기
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Place | null>(null);

  // 직접 입력
  const [manualName, setManualName] = useState("");
  const [manualStation, setManualStation] = useState<Station | null>(null);
  const [manualCategory, setManualCategory] = useState<PlaceCategory | null>(null);
  const [manualUrl, setManualUrl] = useState("");
  const [stationQuery, setStationQuery] = useState("");
  const stationSearch = useStationSearch(stationQuery);

  const keyword = query.trim();
  const search = useRestaurantSearch(query, officeAddressKey);
  const isAdded = (place: Place) =>
    added.some(
      (item) => item.restaurantId !== undefined && item.restaurantId === place.restaurantId,
    );
  // 지도 링크는 안 적어도 되지만, 적으면 http:// 나 https:// 로 시작해야 서버가 받는다
  const mapUrl = manualUrl.trim();
  const isUrlValid = !mapUrl || /^https?:\/\/\S+$/.test(mapUrl);
  const canSubmitManual = manualName.trim() && manualStation && manualCategory && isUrlValid;

  const submitPicked = () => {
    if (!picked) return;
    onAdd(picked);
  };

  const submitManual = () => {
    if (!canSubmitManual || !manualStation || !manualCategory) return;
    onAdd({
      id: `manual-${Date.now()}`,
      name: manualName.trim(),
      station: stationLabel(manualStation),
      stationId: manualStation.stationId,
      category: manualCategory,
      mapUrl: mapUrl || undefined,
    });
  };

  const isTall = mode === "station" || (mode === "search" && !picked);

  return (
    <BottomSheet onClose={onClose} label="장소 후보 추가" fullHeight={isTall}>
      {mode === "station" ? (
        <>
          <h2 className="text-title3 text-gray-900">가게 근처 역</h2>
          <div className="mt-5">
            <SearchInput
              value={stationQuery}
              onChange={(event) => setStationQuery(event.target.value)}
              placeholder="역 이름 검색"
              aria-label="역 이름 검색"
              autoFocus
            />
          </div>
          <SearchFeedback
            status={stationSearch.status}
            error={stationSearch.error}
            empty={stationSearch.stations.length === 0}
          />
          <ul className="mt-2">
            {stationSearch.stations.map((station) => (
              <li key={station.stationId}>
                <button
                  type="button"
                  onClick={() => {
                    setManualStation(station);
                    setMode("manual");
                  }}
                  className="block h-14 w-full border-b border-gray-100 px-1.5 text-left text-body font-bold text-gray-900"
                >
                  <HighlightText text={stationLabel(station)} query={stationQuery} hangul />
                  {/* 서울이 아닌 역만 지역을 붙인다 (같은 이름의 역 구분) */}
                  {station.region !== "SEOUL" && (
                    <span className="ml-1 text-caption font-normal text-gray-400">
                      {station.regionLabel}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : mode === "manual" ? (
        <>
          <h2 className="text-title3 text-gray-900">직접 입력하기</h2>
          <div className="mt-6 flex flex-col gap-5">
            <Field label="가게 이름" htmlFor="manual-name">
              <TextInput
                id="manual-name"
                value={manualName}
                onChange={(event) => setManualName(event.target.value)}
                placeholder="예) 역삼 숯불갈비"
                maxLength={30}
              />
            </Field>

            <Field label="가까운 역">
              <button
                type="button"
                onClick={() => setMode("station")}
                className="flex h-[54px] w-full items-center rounded-lg border border-gray-200 px-[17px] text-left text-heading"
              >
                <span className={`flex-1 ${manualStation ? "text-gray-900" : "text-gray-400"}`}>
                  {manualStation ? stationLabel(manualStation) : "역 선택"}
                </span>
                <Image src={chevronRight} alt="" draggable={false} />
              </button>
            </Field>

            <Field label="종류">
              <div className="flex flex-wrap gap-[7px]">
                {placeCategories.map((category) => (
                  <SelectChip
                    key={category}
                    size="sm"
                    selected={category === manualCategory}
                    onClick={() => setManualCategory(category)}
                  >
                    {category}
                  </SelectChip>
                ))}
              </div>
            </Field>

            <Field label="지도 링크 (선택)" htmlFor="manual-url">
              <TextInput
                id="manual-url"
                type="url"
                inputMode="url"
                value={manualUrl}
                onChange={(event) => setManualUrl(event.target.value)}
                placeholder="https://"
                maxLength={500}
                aria-invalid={!isUrlValid}
                aria-describedby={isUrlValid ? undefined : "manual-url-help"}
              />
              {!isUrlValid && (
                <p id="manual-url-help" className="mt-2 px-1 text-caption text-gray-500">
                  http:// 또는 https://로 시작하는 링크를 넣어주세요
                </p>
              )}
            </Field>
          </div>

          <div className="mt-7 shrink-0">
            <CtaButton disabled={!canSubmitManual} onClick={submitManual}>
              후보 올리기
            </CtaButton>
            <button
              type="button"
              onClick={() => setMode("search")}
              className="mt-2 h-11 w-full text-label text-gray-500"
            >
              검색으로 찾을게요
            </button>
          </div>
        </>
      ) : picked ? (
        <>
          <h2 className="text-title3 text-gray-900">장소 후보 추가</h2>
          <p className="mt-5 text-caption font-medium text-gray-500">선택한 가게</p>
          <div className="mt-2 flex items-center rounded-xl bg-surface-box py-4 pr-3.5 pl-[18px]">
            <div className="min-w-0 flex-1">
              <p className="truncate text-heading font-bold text-gray-900">{picked.name}</p>
              <p className="mt-0.5 text-caption text-gray-500">
                {[picked.category, placeLocation(picked)].filter(Boolean).join(" · ")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPicked(null)}
              className="ml-3 h-[34px] shrink-0 rounded-sm bg-white px-3 text-label font-bold text-gray-700 shadow-[0_0_0_1px_rgb(0_0_0/0.04)]"
            >
              변경
            </button>
          </div>
          <p className="mt-2.5 px-1 text-caption text-gray-500">{picked.address}</p>

          <div className="mt-6 shrink-0">
            <CtaButton onClick={submitPicked}>후보 올리기</CtaButton>
          </div>
        </>
      ) : (
        <>
          <h2 className="text-title3 text-gray-900">장소 후보 추가</h2>
          <p className="mt-1 text-sub text-gray-600">가게 이름으로 찾아보세요</p>
          <div className="mt-5">
            <SearchInput
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="가게 이름 검색 (예: 숯불갈비)"
              aria-label="가게 이름 검색"
              autoFocus
            />
          </div>

          {/* 검색 결과가 없거나 검색에 실패했을 때만: 안내 문구 + 직접 입력으로 넘어가는 버튼 */}
          <SearchFeedback
            status={search.status}
            error={search.error}
            empty={search.places.length === 0}
            emptyMessage={<p className="text-label">‘{keyword}’ 검색 결과가 없어요</p>}
            className="mt-12"
          />
          {search.status === "done" && search.places.length === 0 && (
            <button
              type="button"
              onClick={() => setMode("manual")}
              className="mx-auto mt-3 block h-11 text-label font-bold text-gray-700 underline"
            >
              직접 입력할게요
            </button>
          )}

          {search.places.length > 0 && (
            <ul className="mt-2">
              {search.places.map((place) => (
                <li key={place.id}>
                  <button
                    type="button"
                    disabled={isAdded(place)}
                    onClick={() => setPicked(place)}
                    className="block w-full border-b border-gray-100 px-1.5 py-3.5 text-left disabled:opacity-50"
                  >
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-body font-bold text-gray-900">
                        <HighlightText text={place.name} query={keyword} />
                      </span>
                      <span className="flex h-[18px] shrink-0 items-center rounded-xs border border-gray-300 px-1 text-[11px] font-bold text-gray-600">
                        {place.category}
                      </span>
                      {isAdded(place) && (
                        <span className="ml-auto shrink-0 text-caption text-gray-500">
                          이미 올렸어요
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-caption text-gray-500">{place.address}</span>
                    <span className="block text-caption text-gray-500">{placeLocation(place)}</span>
                  </button>
                </li>
              ))}
              {search.hasNext && <LoadMoreTrigger onVisible={search.loadMore} />}
            </ul>
          )}
        </>
      )}
    </BottomSheet>
  );
}
