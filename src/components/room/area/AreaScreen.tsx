"use client";

import Image from "next/image";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";

import bookmarkIcon from "@/assets/icons/bookmark.svg";
import bookmarkFilledIcon from "@/assets/icons/bookmark-filled.svg";
import chevronLeft from "@/assets/icons/chevron-left.svg";
import LoadMoreTrigger from "@/components/common/LoadMoreTrigger";
import SearchFeedback from "@/components/common/SearchFeedback";
import SearchInput from "@/components/common/SearchInput";
import Toast, { useToast } from "@/components/common/Toast";
import { formatDistance } from "@/components/create-meeting/format";
import { placeCategories, type PlaceCategory } from "@/components/create-meeting/types";
import { errorMessage } from "@/lib/api";

import { addPlace } from "../placeActions";
import { RoomGate } from "../RoomStatus";
import type { Room } from "../types";
import { categoryStyle } from "./categoryStyle";
import { useAreaRestaurants, type AreaRestaurant } from "./useAreaRestaurants";

/**
 * /meetings/[id]/area?station=21&name=역삼 — 동네 가게 보기 (Figma 08-01 ~ 08-04).
 * 장소 탭 "여기서 모이면 공평해요"의 "이 동네 가게 보기 →"에서 들어온다.
 * 역에서 1km 안 가게를 가까운 순으로 보여 주고, 검색 + 음식 종류 칩으로 거른다 (서버에서 거름).
 * 책갈피를 누르면 장소 후보에 올린다 (POST venue-candidates { restaurantId })
 */
export default function AreaScreen() {
  const { id } = useParams<{ id: string }>();
  return (
    <RoomGate key={id} roomId={id}>
      {(room) => <AreaView room={room} />}
    </RoomGate>
  );
}

/** room: roomStore의 방. 책갈피로 후보를 올리면 장소 탭에도 바로 보인다 */
function AreaView({ room }: { room: Room }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const stationId = Number(searchParams.get("station"));
  const info = room.areas?.list.find((area) => area.stationId === stationId);
  // 이름은 주소로 같이 받는다 (추천 목록에 없는 역이어도 제목을 그릴 수 있게)
  const station = `${info?.name ?? searchParams.get("name") ?? ""}역`;

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PlaceCategory | null>(null);
  const [toast, showToast] = useToast();

  const goBack = () => {
    // 주소로 바로 들어왔으면 돌아갈 곳이 없으니 회식방 장소 탭으로
    if (window.history.length > 1) router.back();
    else router.replace(`/meetings/${room.id}?tab=place`);
  };

  return (
    <main className="min-h-dvh bg-white pb-10">
      {/* 검색창 + 음식 종류 칩은 스크롤해도 위에 붙어 있다 */}
      <header className="sticky top-0 z-20 bg-white">
        <div className="flex h-14 items-center pr-4 pl-2">
          <button
            type="button"
            onClick={goBack}
            aria-label="뒤로 가기"
            className="flex size-10 shrink-0 items-center justify-center"
          >
            <Image src={chevronLeft} alt="" draggable={false} />
          </button>
          <div className="ml-1.5 min-w-0 flex-1">
            <SearchInput
              variant="outline"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`${station} 근처 가게 검색`}
              aria-label={`${station} 근처 가게 검색`}
            />
          </div>
        </div>
        <div
          className="flex h-14 items-center gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="음식 종류"
        >
          <CategoryChip selected={category === null} onClick={() => setCategory(null)}>
            전체
          </CategoryChip>
          {placeCategories.map((item) => (
            <CategoryChip key={item} selected={category === item} onClick={() => setCategory(item)}>
              <Image
                src={categoryStyle[item].icon}
                alt=""
                sizes="18px"
                draggable={false}
                className="size-[18px]"
              />
              {item}
            </CategoryChip>
          ))}
        </div>
      </header>

      <p className="mt-0.5 px-6 text-caption text-gray-500">
        <b className="font-bold text-gray-800">{station}</b>
        {info?.fromOffice != null && ` · 회사에서 ${info.fromOffice}분`}
        {info && ` · 귀가 평균 ${info.avgHome}분`}
      </p>

      {Number.isInteger(stationId) && stationId > 0 ? (
        // 음식 종류를 바꾸면 목록을 새로 그려 처음부터 받는다 (이전 종류 가게가 잠깐 남아 보이지 않게)
        <RestaurantList
          key={category ?? "all"}
          room={room}
          stationId={stationId}
          station={station}
          keyword={query}
          category={category}
          onToast={showToast}
        />
      ) : (
        <p className="pt-11 text-center text-body text-gray-500">동네를 찾을 수 없어요</p>
      )}

      <Toast message={toast} />
    </main>
  );
}

function RestaurantList({
  room,
  stationId,
  station,
  keyword,
  category,
  onToast,
}: {
  room: Room;
  stationId: number;
  /** "역삼역" */
  station: string;
  keyword: string;
  category: PlaceCategory | null;
  onToast: (message: string) => void;
}) {
  const { status, restaurants, error, hasNext, loadMore } = useAreaRestaurants(
    room.id,
    stationId,
    keyword,
    category,
  );
  // 올리는 중인 가게 (두 번 눌러 두 번 올리지 않게)
  const [adding, setAdding] = useState<number | null>(null);

  const canAdd = room.placeRules.canAdd;
  // 받아 온 뒤에 올렸을 수도 있으니 지금 방의 후보와도 비교한다
  const isAdded = (restaurant: AreaRestaurant) =>
    restaurant.added ||
    room.places.some((candidate) => candidate.place.restaurantId === restaurant.restaurantId);

  // 장소 후보로 올린다 (서버 저장). 장소 탭 목록도 같이 바뀐다
  const add = async (restaurant: AreaRestaurant) => {
    if (adding !== null) return;
    setAdding(restaurant.restaurantId ?? null);
    try {
      await addPlace(room, restaurant);
      onToast("후보에 추가했어요");
    } catch (addError) {
      onToast(errorMessage(addError));
    } finally {
      setAdding(null);
    }
  };

  const trimmed = keyword.trim();
  return (
    <>
      <SearchFeedback
        status={status}
        error={error}
        empty={restaurants.length === 0}
        emptyMessage={trimmed ? `‘${trimmed}’에 맞는 가게가 없어요` : "이 종류 가게가 없어요"}
        className="pt-11"
      />
      {restaurants.length > 0 && (
        <ul className="mt-1">
          {restaurants.map((restaurant) => (
            <RestaurantCard
              key={restaurant.id}
              restaurant={restaurant}
              station={station}
              // 후보를 올릴 수 없는 사람(공식 회식 참석자, 확정된 회식)에게는 책갈피를 숨긴다
              added={canAdd ? isAdded(restaurant) : undefined}
              onAdd={() => add(restaurant)}
            />
          ))}
          {hasNext && <LoadMoreTrigger onVisible={loadMore} />}
        </ul>
      )}
    </>
  );
}

/** 음식 종류 칩: 네모난 흰 칩, 고르면 검정 */
function CategoryChip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex h-[38px] shrink-0 items-center gap-1 rounded-[10px] border px-3.5 text-label font-bold whitespace-nowrap transition-colors ${
        selected
          ? "border-gray-900 bg-gray-900 text-white"
          : "border-gray-200 bg-white text-gray-700"
      }`}
    >
      {children}
    </button>
  );
}

function RestaurantCard({
  restaurant,
  station,
  added,
  onAdd,
}: {
  restaurant: AreaRestaurant;
  /** 기준 역 ("역삼역"). 거리는 이 역에서 잰 값이다 */
  station: string;
  /** 이미 후보인지. undefined면 책갈피를 안 그린다 */
  added?: boolean;
  onAdd: () => void;
}) {
  const style = categoryStyle[restaurant.category];
  // 1인 금액·특징 태그는 API에 없어서 거리만 보여 준다
  const meta = [
    restaurant.distanceMeters != null
      ? `${station} ${formatDistance(restaurant.distanceMeters)}`
      : station,
    restaurant.category,
  ].join(" · ");

  return (
    <li className="flex items-start px-6 py-4">
      <div
        className={`flex size-[76px] shrink-0 items-center justify-center rounded-md ${style.bg}`}
      >
        <Image src={style.icon} alt="" sizes="40px" draggable={false} className="size-10" />
      </div>

      <div className="ml-3.5 min-w-0 flex-1">
        <p className="truncate text-caption text-gray-500">{meta}</p>
        <p className="mt-0.5 truncate text-heading font-bold text-gray-900">{restaurant.name}</p>
        {restaurant.address && (
          <p className="mt-[3px] truncate text-label font-medium text-gray-700">
            {restaurant.address}
          </p>
        )}
      </div>

      {added !== undefined && (
        <button
          type="button"
          onClick={onAdd}
          // 이미 올린 가게는 다시 못 올린다 (빼는 건 장소 탭에서)
          disabled={added}
          aria-label={added ? `${restaurant.name} 후보에 있어요` : `${restaurant.name} 후보에 추가`}
          className="-mt-[5px] -mr-[13px] ml-1 flex size-10 shrink-0 items-center justify-center"
        >
          <Image src={added ? bookmarkFilledIcon : bookmarkIcon} alt="" draggable={false} />
        </button>
      )}
    </li>
  );
}
