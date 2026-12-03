import type { Address } from "@/types/location";

/**
 * 고른 주소 카드 (높이 78px): 도로명 + 동 · 가까운 역 + 오른쪽 "변경" 버튼.
 * label을 주면 카드 위에 작은 이름표 (예: 박대리님 회사)
 */
export default function AddressCard({
  address,
  label,
  onChange,
}: {
  address: Address;
  label?: string;
  onChange: () => void;
}) {
  return (
    <div>
      {label && <p className="mb-2 px-0.5 text-caption text-gray-500">{label}</p>}
      <div className="flex h-[78px] items-center rounded-lg bg-surface-box pr-3.5 pl-[18px]">
        <div className="min-w-0 flex-1">
          <p className="truncate text-heading font-bold text-gray-900">{address.road}</p>
          <p className="mt-0.5 truncate text-caption text-gray-500">
            {address.dong} · {address.walk}
          </p>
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
