"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import hourglassIcon from "@/assets/images/icons/hourglass.png";
import trashIcon from "@/assets/images/icons/trash.png";
import PageHeader from "@/components/common/PageHeader";

/** 회식방 불러오는 중 (Figma 12-02) */
export function RoomLoading() {
  const router = useRouter();
  return (
    <main className="min-h-dvh bg-white">
      <PageHeader onBack={() => router.back()} />
      <div className="flex flex-col items-center pt-[42px]" role="status">
        <Image
          src={hourglassIcon}
          alt=""
          sizes="56px"
          priority
          draggable={false}
          className="size-14"
        />
        <p className="mt-3 text-sub text-gray-500">방을 불러오는 중</p>
      </div>
    </main>
  );
}

/** 회식을 못 불러옴 (서버에 닿지 못함 등): 서버가 준 문구 + 다시 시도 */
export function RoomLoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  const router = useRouter();
  return (
    <main className="min-h-dvh bg-white">
      <PageHeader onBack={() => router.back()} />
      <div className="flex flex-col items-center px-6 pt-[42px] text-center" role="alert">
        <h1 className="text-heading font-bold text-gray-800">회식을 불러오지 못했어요</h1>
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

/** 없는 회식 (Figma 12-01): 방장이 삭제했거나 링크가 잘못됨 */
export function RoomNotFound() {
  const router = useRouter();
  return (
    <main className="min-h-dvh bg-white">
      <PageHeader onBack={() => router.back()} />
      <div className="flex flex-col items-center pt-[42px] text-center">
        <Image src={trashIcon} alt="" sizes="56px" priority draggable={false} className="size-14" />
        <h1 className="mt-4 text-heading font-bold text-gray-800">없는 회식이에요</h1>
        <p className="mt-2.5 text-sub text-gray-500">방장이 삭제했거나 링크가 잘못됐어요</p>
        <Link
          href="/"
          className="mt-6 flex h-[38px] items-center rounded-md bg-primary-50 px-4 text-label font-bold text-primary-dark"
        >
          홈으로
        </Link>
      </div>
    </main>
  );
}
