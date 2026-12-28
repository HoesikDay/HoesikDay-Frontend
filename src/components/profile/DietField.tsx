import SelectChip from "@/components/common/SelectChip";
import { foodTags, type FoodTag, type Profile } from "@/types/profile";

type DietValue = Pick<Profile, "dislikes" | "customDislike">;

/**
 * 못 먹는 음식: 칩 여러 개 고르기 + 직접 입력.
 * "없어요"를 고르면 다른 칩이 풀리고, 다른 칩을 고르면 "없어요"가 풀린다
 */
export default function DietField({
  value,
  onChange,
  showLabel = true,
}: {
  value: DietValue;
  onChange: (value: DietValue) => void;
  /** 위의 "못 먹는 음식" 이름표 (바텀시트는 제목이 같아서 숨김) */
  showLabel?: boolean;
}) {
  const toggle = (tag: FoodTag) => {
    if (tag === "없어요") {
      const isOn = value.dislikes.includes("없어요");
      onChange({
        dislikes: isOn ? [] : ["없어요"],
        customDislike: isOn ? value.customDislike : "",
      });
      return;
    }
    const next = value.dislikes.includes(tag)
      ? value.dislikes.filter((item) => item !== tag)
      : [...value.dislikes, tag];
    // 칩 순서대로 정렬하고 "없어요"는 뺀다
    onChange({
      ...value,
      dislikes: foodTags.filter((item) => item !== "없어요" && next.includes(item)),
    });
  };

  return (
    <div>
      {showLabel && <p className="mb-2 text-caption font-medium text-gray-600">못 먹는 음식</p>}
      <div className="flex flex-wrap gap-x-[7px] gap-y-2" role="group" aria-label="못 먹는 음식">
        {foodTags.map((tag) => (
          <SelectChip
            key={tag}
            size="sm"
            selected={value.dislikes.includes(tag)}
            onClick={() => toggle(tag)}
          >
            {tag}
          </SelectChip>
        ))}
      </div>
      <input
        value={value.customDislike}
        onChange={(event) =>
          onChange({
            dislikes: value.dislikes.filter((item) => item !== "없어요"),
            customDislike: event.target.value,
          })
        }
        placeholder="직접 입력 (예: 오이, 고수)"
        maxLength={30}
        aria-label="못 먹는 음식 직접 입력"
        className="mt-2.5 h-[46px] w-full rounded-lg border border-gray-200 bg-white px-[17px] text-sub text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-primary"
      />
    </div>
  );
}
