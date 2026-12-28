import type { Place } from "../types";

/**
 * 4단계: 장소 후보.
 * 올린 후보 카드 목록 + 점선 "장소 후보 추가" 버튼 (누르면 시트가 열린다)
 */
export default function PlaceStep({
  places,
  onAddClick,
  onRemove,
}: {
  places: Place[];
  onAddClick: () => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      {places.map((place) => (
        <div
          key={place.id}
          className="flex h-[74px] items-center rounded-lg bg-surface-box pr-2 pl-4"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-white text-[18px]">
            🍽️
          </span>
          <div className="ml-3 min-w-0 flex-1">
            <p className="truncate text-body font-bold text-gray-900">{place.name}</p>
            <p className="truncate text-caption text-gray-500">
              {[place.station, place.category].filter(Boolean).join(" · ")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onRemove(place.id)}
            aria-label={`${place.name} 후보 빼기`}
            className="flex size-10 shrink-0 items-center justify-center text-body text-gray-400"
          >
            ✕
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={onAddClick}
        className="h-14 rounded-lg border border-dashed border-gray-200 text-body font-bold text-gray-700"
      >
        ＋ 장소 후보 추가
      </button>
    </div>
  );
}
