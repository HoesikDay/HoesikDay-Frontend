import Image from "next/image";

import meetingFlash from "@/assets/images/home/meeting-flash.png";
import meetingOfficial from "@/assets/images/home/meeting-official.png";
import type { MeetingType } from "@/types/meeting";

/** md: 홈 목록 카드 (42px 상자) / lg: 회식 만들기 종류 선택 카드 (52px 상자) */
const sizes = {
  md: { box: "size-[42px] rounded-lg", official: "size-[30px]", flash: "size-[30.6px]" },
  lg: { box: "size-[52px] rounded-xl", official: "size-[37px]", flash: "size-[37.8px]" },
};

/**
 * 회식 종류 아이콘. 앱 전체에서 이 아이콘 하나만 쓴다.
 * 공식 회식은 고기, 번개는 번개 (Figma에서 번개는 살짝 기울어져 있음)
 */
export default function MeetingTypeIcon({
  type,
  size = "md",
}: {
  type: MeetingType;
  size?: keyof typeof sizes;
}) {
  const style = sizes[size];
  return (
    <span className={`flex shrink-0 items-center justify-center bg-gray-100 ${style.box}`}>
      {type === "official" ? (
        <Image
          src={meetingOfficial}
          alt="공식 회식"
          sizes="40px"
          draggable={false}
          className={style.official}
        />
      ) : (
        <Image
          src={meetingFlash}
          alt="번개"
          sizes="40px"
          draggable={false}
          className={`rotate-[5.16deg] ${style.flash}`}
        />
      )}
    </span>
  );
}
