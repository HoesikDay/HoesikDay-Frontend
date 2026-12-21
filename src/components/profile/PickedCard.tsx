import ChangeButton from "@/components/common/ChangeButton";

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
        <ChangeButton tone="white" className="ml-3" onClick={onChange} />
      </div>
    </div>
  );
}
