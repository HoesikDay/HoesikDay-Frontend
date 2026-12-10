"use client";

import Image from "next/image";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState, useSyncExternalStore, type ReactNode } from "react";

import bookmarkIcon from "@/assets/icons/bookmark.svg";
import bookmarkFilledIcon from "@/assets/icons/bookmark-filled.svg";
import chevronLeft from "@/assets/icons/chevron-left.svg";
import SearchInput from "@/components/common/SearchInput";
import Toast, { useToast } from "@/components/common/Toast";
import { formatDistance } from "@/components/create-meeting/format";
import { placeCategories } from "@/components/create-meeting/mockData";
import type { PlaceCategory } from "@/components/create-meeting/types";
import { useIsClient } from "@/hooks/useIsClient";

import { canAddCandidate, formatWon, newPlaceCandidate } from "../roomLogic";
import { RoomLoading, RoomNotFound } from "../RoomStatus";
import { findRoom, getRoomSnapshot, saveRoom, subscribeRooms } from "../roomStore";
import type { Room } from "../types";
import { categoryStyle, mockAreaRestaurants, type AreaRestaurant } from "./areaRestaurants";

/**
 * /meetings/[id]/area?name=강남 — 동네 가게 보기 (Figma 08-01 ~ 08-04).
 * 장소 탭 "여기서 모이면 공평해요"의 "이 동네 가게 보기 →"에서 들어온다.
 * 검색 + 음식 종류 칩으로 거르고, 책갈피를 누르면 장소 후보에 올린다
 */
export default function AreaScreen() {
  const { id } = useParams<{ id: string }>();
  const isClient = useIsClient();
  if (!isClient) return <RoomLoading />;
  return <AreaLoader key={id} roomId={id} />;
}

function AreaLoader({ roomId }: { roomId: string }) {
  const [initial] = useState(() => findRoom(roomId));
  if (!initial) return <RoomNotFound />;
  return <AreaView initial={initial} />;
}

function AreaView({ initial }: { initial: Room }) {
  const router = useRouter();
  const area = useSearchParams().get("name") ?? "";
  // 회식방 화면과 같은 저장소를 구독한다. 책갈피로 후보를 올리면 장소 탭에도 바로 보인다
  const room =
    useSyncExternalStore(
      subscribeRooms,
      () => getRoomSnapshot(initial.id),
      () => null,
    ) ?? initial;

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PlaceCategory | null>(null);
  const [toast, showToast] = useToast();
  const [restaurants] = useState(() => mockAreaRestaurants(area));

  const station = `${area}역`;
  const info = room.areas.find((item) => item.name === area);
  const canAdd = room.joined && canAddCandidate(room);
  const keyword = query.trim();
  const shown = restaurants.filter(
    (restaurant) =>
      (!category || restaurant.category === category) &&
      (!keyword || restaurant.name.toLowerCase().includes(keyword.toLowerCase())),
  );

  const goBack = () => {
    // 주소로 바로 들어왔으면 돌아갈 곳이 없으니 회식방 장소 탭으로
    if (window.history.length > 1) router.back();
    else router.replace(`/meetings/${room.id}?tab=place`);
  };

  const isAdded = (restaurant: AreaRestaurant) =>
    room.places.some((candidate) => candidate.place.id === restaurant.id);

  const add = (restaurant: AreaRestaurant) => {
    const place = {
      id: restaurant.id,
      name: restaurant.name,
      category: restaurant.category,
      station: restaurant.nearestStation,
    };
    saveRoom({
      ...room,
      places: [...room.places, newPlaceCandidate(room, place, restaurant.price ?? null)],
    });
    showToast("후보에 추가했어요");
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
        {info && ` · 회사에서 ${info.fromOffice}분 · 귀가 평균 ${info.avgHome}분`}
      </p>

      {shown.length === 0 ? (
        <p className="pt-11 text-center text-body text-gray-500">
          {keyword ? `‘${keyword}’에 맞는 가게가 없어요` : "이 종류 가게가 없어요"}
        </p>
      ) : (
        <ul className="mt-1">
          {shown.map((restaurant) => (
            <RestaurantCard
              key={restaurant.id}
              restaurant={restaurant}
              budget={room.budget}
              // 후보를 올릴 수 없는 사람(공식 회식 참석자)에게는 책갈피를 숨긴다
              added={canAdd ? isAdded(restaurant) : undefined}
              onAdd={() => add(restaurant)}
            />
          ))}
        </ul>
      )}

      <Toast message={toast} />
    </main>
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
  budget,
  added,
  onAdd,
}: {
  restaurant: AreaRestaurant;
  /** 1인 예산 (공식 회식만) */
  budget: number | null;
  /** 이미 후보인지. undefined면 책갈피를 안 그린다 */
  added?: boolean;
  onAdd: () => void;
}) {
  const style = categoryStyle[restaurant.category];
  const { price, tags = [] } = restaurant;
  const overBudget = price != null && budget != null && price > budget;

  return (
    <li className="flex items-start px-6 py-4">
      <div
        className={`flex size-[76px] shrink-0 items-center justify-center rounded-md ${style.bg}`}
      >
        <Image src={style.icon} alt="" sizes="40px" draggable={false} className="size-10" />
      </div>

      <div className="ml-3.5 min-w-0 flex-1">
        <p className="truncate text-caption text-gray-500">
          {restaurant.nearestStation} {formatDistance(restaurant.distanceMeters)} ·{" "}
          {restaurant.category}
        </p>
        <p className="mt-0.5 truncate text-heading font-bold text-gray-900">{restaurant.name}</p>
        {price != null && (
          <p className="mt-[3px] text-label font-medium text-gray-700">
            1인 {formatWon(price)}
            {budget != null && (
              <span className={overBudget ? "text-red" : "text-gray-500"}>
                {" · "}
                {overBudget ? "예산 초과" : "예산 안"}
              </span>
            )}
          </p>
        )}
        {tags.length > 0 && (
          <div className="mt-[7px] flex flex-wrap gap-[5px]">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex h-[22px] items-center rounded-xs bg-surface-tag px-[7px] text-small font-medium text-tag"
              >
                {tag}
              </span>
            ))}
          </div>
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
