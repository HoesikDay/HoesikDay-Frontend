import Image, { type StaticImageData } from "next/image";

/** 회색 동그라미 안의 3D 아이콘 (내 정보, 지금 1위, 가는 길 줄 왼쪽) */
export default function IconCircle({
  icon,
  size = 42,
  className = "bg-gray-100",
}: {
  icon: StaticImageData;
  /** 동그라미 지름 (42 또는 44) */
  size?: 42 | 44;
  className?: string;
}) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full ${className} ${
        size === 42 ? "size-[42px]" : "size-11"
      }`}
    >
      <Image src={icon} alt="" sizes="26px" draggable={false} className="size-[26px]" />
    </span>
  );
}
