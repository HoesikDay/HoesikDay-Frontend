/**
 * 고른 위치 카드 (높이 78px): 굵은 제목 + 작은 설명 + 오른쪽 "변경" 버튼. 주소와 역이 같이 쓴다.
 * label을 주면 카드 위에 작은 이름표 (예: 박대리님 회사)
 */
export default function PickedCard({
  title,
  detail,
  label,
  onChange,
}: {
  title: string;
  detail: string;
  label?: string;
  onChange: () => void;
}) {
  return (
    <div>
      {label && <p className="mb-2 px-0.5 text-caption text-gray-500">{label}</p>}
      <div className="flex h-[78px] items-center rounded-lg bg-surface-box pr-3.5 pl-[18px]">
        <div className="min-w-0 flex-1">
          <p className="truncate text-heading font-bold text-gray-900">{title}</p>
          <p className="mt-0.5 truncate text-caption text-gray-500">{detail}</p>
        </div>
        <button
          type="button"
          onClick={onChange}
          className="ml-3 h-[34px] shrink-0 rounded-sm bg-white px-3 text-label font-bold text-gray-700 shadow-[0_0_0_1px_rgb(0_0_0/0.04)]"
        >
          변경
        </button>
      </div>
    </div>
  );
}
