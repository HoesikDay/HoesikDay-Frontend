/**
 * 회색 바탕 안에서 하나를 고르는 탭 (높이 48px).
 * 고른 탭은 흰 버튼이 떠 있는 모양. 예) 주소로 찾기 / 가까운 역만
 */
export default function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** 화면 낭독기가 읽을 이름 */
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex h-12 rounded-md bg-gray-100 p-1">
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            className={`flex-1 rounded-[9px] text-sub font-bold transition-colors ${
              isActive
                ? "bg-white text-gray-900 shadow-[0_1px_3px_rgb(0_0_0/0.08)]"
                : "text-gray-500"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
