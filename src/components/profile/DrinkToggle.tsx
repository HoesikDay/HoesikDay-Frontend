import Image from "next/image";

import beerIcon from "@/assets/images/icons/beer.png";
import Switch from "@/components/common/Switch";

/** "술 마셔요" 토글. withIcon이면 왼쪽에 맥주 아이콘 (디자인 시스템 호프 아이콘) */
export default function DrinkToggle({
  checked,
  onChange,
  withIcon = false,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  withIcon?: boolean;
}) {
  return (
    <div className="flex items-center">
      {withIcon && (
        <span className="mr-3.5 flex size-[42px] shrink-0 items-center justify-center rounded-full bg-gray-100">
          <Image src={beerIcon} alt="" sizes="26px" draggable={false} className="size-[26px]" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-body font-bold text-gray-900">술 마셔요</p>
        <p className="text-caption text-gray-500">메뉴 고를 때 참고해요</p>
      </div>
      <Switch checked={checked} onChange={onChange} label="술 마셔요" />
    </div>
  );
}
