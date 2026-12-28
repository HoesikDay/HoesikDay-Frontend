import type { RoomTab } from "./types";

/**
 * 회식방 탭 바 (높이 49px). 스크롤해도 상단 바 아래에 붙어 있다.
 * 확정되면 "확정" 옆에 보라 점
 */
export default function RoomTabs({
  tabs,
  value,
  onChange,
  confirmed,
}: {
  tabs: { key: RoomTab; label: string }[];
  value: RoomTab;
  onChange: (tab: RoomTab) => void;
  confirmed: boolean;
}) {
  return (
    <div
      role="tablist"
      aria-label="회식방 메뉴"
      className="sticky top-14 z-10 mt-[19px] flex h-[49px] gap-5 border-b border-gray-100 bg-white pl-[26px]"
    >
      {tabs.map((tab) => {
        const isActive = tab.key === value;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.key)}
            className={`relative flex items-start pt-3 text-body font-bold transition-colors ${
              isActive ? "text-gray-900" : "text-gray-400"
            }`}
          >
            {tab.label}
            {tab.key === "confirm" && confirmed && (
              <span aria-label="확정됨" className="mt-2 ml-0.5 size-1.5 rounded-full bg-primary" />
            )}
            {isActive && (
              <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-[2px] bg-gray-900" />
            )}
          </button>
        );
      })}
    </div>
  );
}
