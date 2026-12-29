"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import trashIcon from "@/assets/images/icons/trash.png";
import LoadError from "@/components/common/LoadError";
import { LoadingScreen } from "@/components/common/LoadingCharacter";
import PageHeader from "@/components/common/PageHeader";
import { smallButtonClass } from "@/components/common/SmallButton";
import { markOnboardingSeen } from "@/components/onboarding/onboardingSeen";

import { useRoom } from "./roomStore";
import { useRoomEvents } from "./roomSync";
import type { Room } from "./types";

/** 회식방 여는 중 (Figma 12-02B) */
export function RoomLoading() {
  return <LoadingScreen title="회식방 여는 중" description="친구들이 먼저 자리 잡고 있어요" />;
}

/** 회식을 못 불러옴 (서버에 닿지 못함 등): 서버가 준 문구 + 다시 시도 */
export function RoomLoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  const router = useRouter();
  return (
    <main className="min-h-dvh bg-white">
      <PageHeader onBack={() => router.back()} />
      <LoadError
        title="회식을 불러오지 못했어요"
        message={message}
        onRetry={onRetry}
        className="pt-[42px]"
      />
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
        <Image
          src={trashIcon}
          alt=""
          sizes="56px"
          loading="eager"
          draggable={false}
          className="size-14"
        />
        <h1 className="mt-4 text-heading font-bold text-gray-800">없는 회식이에요</h1>
        <p className="mt-2.5 text-sub text-gray-500">방장이 삭제했거나 링크가 잘못됐어요</p>
        <Link href="/" className={`mt-6 ${smallButtonClass}`}>
          홈으로
        </Link>
      </div>
    </main>
  );
}

/**
 * 회식방을 불러와서 다 받으면 children(room)을 그린다.
 * 불러오는 중 / 없는 회식 / 불러오기 실패 화면은 여기서 보여 준다.
 * 방이 바뀌면(서버에서 새로 받거나 화면에서 바꾸면) children이 새 방으로 다시 그려진다
 */
export function RoomGate({
  roomId,
  children,
}: {
  roomId: string;
  children: (room: Room) => ReactNode;
}) {
  const [state, retry] = useRoom(roomId);
  // 방을 보는 동안 다른 멤버가 바꾼 것을 실시간으로 받는다 (참여 중인 방일 때만)
  useRoomEvents(roomId, state.status === "ready");
  // 링크·알림으로 회식방에 바로 들어온 멤버가 홈으로 가면 온보딩 대신 회식 목록이 나오게 한다
  useEffect(() => {
    if (state.status === "ready") markOnboardingSeen();
  }, [state.status]);
  if (state.status === "notFound") return <RoomNotFound />;
  if (state.status === "error") return <RoomLoadError message={state.message} onRetry={retry} />;
  if (state.status === "loading") return <RoomLoading />;
  return children(state.room);
}
