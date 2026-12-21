import Image from "next/image";

import pigCryingImage from "@/assets/images/error/pig-crying.svg";

import SmallButton from "./SmallButton";

/**
 * 불러오기 실패: 우는 돼지 + 제목 + 서버가 준 문구 + 다시 시도.
 * 홈 목록·회식방·내 정보에서 같은 모양으로 쓴다
 */
export default function LoadError({
  title,
  message,
  onRetry,
  as: Heading = "h1",
  className = "",
}: {
  /** 예) 회식을 불러오지 못했어요 */
  title: string;
  message: string;
  onRetry: () => void;
  /** 화면 제목이면 h1, 화면 안 한 부분이면 p */
  as?: "h1" | "p";
  /** 위 여백 등 */
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-center px-6 text-center ${className}`} role="alert">
      <Image src={pigCryingImage} alt="" draggable={false} className="h-auto w-[112px]" />
      <Heading className="mt-8 text-subtitle font-bold text-gray-800">{title}</Heading>
      <p className="mt-2.5 text-body text-gray-500">{message}</p>
      <SmallButton onClick={onRetry} className="mt-6">
        다시 시도
      </SmallButton>
    </div>
  );
}
