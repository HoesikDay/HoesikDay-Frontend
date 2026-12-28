import MeetingTypeIcon from "@/components/common/MeetingTypeIcon";
import type { MeetingType } from "@/types/meeting";

const typeOptions: { type: MeetingType; title: string; description: string; tags: string[] }[] = [
  {
    type: "official",
    title: "공식 회식",
    description: "팀 회식·송년회처럼 방장이 날짜와 장소 후보를 정하고, 다 같이 투표해요",
    tags: ["방장만 후보 추가", "1인 예산", "필수 멤버"],
  },
  {
    type: "flash",
    title: "번개",
    description: "가볍게 모일 때. 참여한 사람 누구나 날짜와 장소를 올리고 같이 골라요",
    tags: ["누구나 후보 추가", "예산 없음"],
  },
];

/** 1단계: 공식 회식 / 번개 고르기. 카드를 누르면 바로 다음 단계로 넘어간다 */
export default function TypeStep({
  selected,
  onSelect,
}: {
  selected: MeetingType | null;
  onSelect: (type: MeetingType) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      {typeOptions.map((option) => {
        const isSelected = option.type === selected;
        return (
          <button
            key={option.type}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(option.type)}
            className={`flex min-h-[146px] items-start gap-5 rounded-2xl border-2 py-[22px] pr-5 pl-[22px] text-left transition-colors ${
              isSelected ? "border-primary bg-primary-25" : "border-gray-200 bg-white"
            }`}
          >
            <MeetingTypeIcon type={option.type} size="lg" />

            <span className="min-w-0 flex-1">
              <span className="block text-[18px] leading-normal font-bold text-gray-900">
                {option.title}
              </span>
              <span className="mt-1 block text-label text-gray-600">{option.description}</span>
              <span className="mt-2.5 flex flex-wrap gap-[5px]">
                {option.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`flex h-[23px] items-center rounded-[6px] px-[7px] text-[11.5px] font-bold transition-colors ${
                      isSelected ? "bg-[#eee9ff] text-[#6a4be8]" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
