import Image from "next/image";

import hourglassIcon from "@/assets/images/icons/hourglass.png";
import PageHeader from "@/components/common/PageHeader";

/** 내 정보 불러오는 중 (회식방 불러오는 중과 같은 모양) */
export function ProfileLoading({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <main className="min-h-dvh bg-white">
      <PageHeader onBack={onBack} title={title} />
      <div className="flex flex-col items-center pt-[42px]" role="status">
        <Image src={hourglassIcon} alt="" sizes="56px" draggable={false} className="size-14" />
        <p className="mt-3 text-sub text-gray-500">내 정보를 불러오는 중</p>
      </div>
    </main>
  );
}

/** 내 정보를 못 불러옴: 서버가 준 문구 + 다시 시도 */
export function ProfileError({
  title,
  message,
  onBack,
  onRetry,
}: {
  /** 상단 바 제목 */
  title: string;
  message: string;
  onBack: () => void;
  onRetry: () => void;
}) {
  return (
    <main className="min-h-dvh bg-white">
      <PageHeader onBack={onBack} title={title} />
      <div className="flex flex-col items-center px-6 pt-[42px] text-center" role="alert">
        <h1 className="text-heading font-bold text-gray-800">내 정보를 불러오지 못했어요</h1>
        <p className="mt-2.5 text-sub text-gray-500">{message}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 flex h-[38px] items-center rounded-md bg-primary-50 px-4 text-label font-bold text-primary-dark"
        >
          다시 시도
        </button>
      </div>
    </main>
  );
}
