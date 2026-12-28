import type { AreaRecommendation, Areas } from "../types";

/** "여기서 모이면 공평해요" 추천 동네 카드들. 추천할 곳이 없으면 이유를 안내한다 */
export default function AreaList({
  areas,
  onShowArea,
}: {
  areas: NonNullable<Areas>;
  onShowArea: (area: AreaRecommendation) => void;
}) {
  return (
    <>
      <h2 className="px-6 text-title2 text-gray-900">여기서 모이면 공평해요</h2>
      {areas.list.length === 0 ? (
        <p className="mx-6 mt-3.5 rounded-xl bg-gray-50 px-4 py-5 text-center text-caption text-gray-500">
          {/* 귀가 평균은 지금 참석 중이고 집 정보가 있는 멤버로만 계산한다 */}
          {areas.commuteMemberCount === 0
            ? "참석자의 집 정보가 모이면 추천해 드려요"
            : "모두가 지하철로 가기 편한 동네를 찾지 못했어요"}
        </p>
      ) : (
        <ul className="mt-3.5 flex snap-x snap-mandatory scroll-px-6 gap-2.5 overflow-x-auto px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {areas.list.map((area, index) => (
            <li key={area.stationId} className="shrink-0 snap-start">
              <button
                type="button"
                onClick={() => onShowArea(area)}
                className="flex h-[152px] w-[156px] flex-col rounded-xl bg-gray-50 px-3.5 pt-[13px] text-left"
              >
                <span className="text-caption font-bold text-primary">추천 {index + 1}</span>
                <span className="mt-px text-lead font-bold text-gray-900">{area.name}</span>
                {/* 회식에 회사 위치가 없으면 "회사에서" 시간이 없다 */}
                {area.fromOffice !== null && (
                  <span className="mt-[7px] flex w-full justify-between text-caption">
                    <span className="text-gray-600">회사에서</span>
                    <span className="font-bold text-gray-800">{area.fromOffice}분</span>
                  </span>
                )}
                <span
                  className={`${area.fromOffice !== null ? "mt-0.5" : "mt-[7px]"} flex w-full justify-between text-caption`}
                >
                  <span className="text-gray-600">귀가 평균</span>
                  <span className="font-bold text-gray-800">{area.avgHome}분</span>
                </span>
                <span className="mt-[9px] text-caption font-bold text-primary">
                  이 동네 가게 보기 →
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
