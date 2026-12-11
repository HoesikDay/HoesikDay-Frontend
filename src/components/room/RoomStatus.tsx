"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import character2 from "@/assets/images/loading/character-2.svg";
import character3 from "@/assets/images/loading/character-3.svg";
import character6 from "@/assets/images/loading/character-6.svg";
import shadowImage from "@/assets/images/loading/shadow.svg";
import trashIcon from "@/assets/images/icons/trash.png";
import PageHeader from "@/components/common/PageHeader";
import { useIsClient } from "@/hooks/useIsClient";

import { useRoom } from "./roomStore";
import type { Room } from "./types";

/** 로딩 화면 캐릭터 (Figma 12-02B·C·D). 들어올 때마다 하나를 고른다 */
const characters = [character2, character3, character6];

/**
 * 회식방 여는 중 (Figma 12-02B·C·D).
 * 캐릭터가 둥실둥실 떠다니고, "여는 중" 뒤의 점 세 개가 물결처럼 차례로 튄다.
 * 움직임 줄이기를 켠 기기에서는 멈춰 있다 (motion-safe)
 */
export function RoomLoading() {
  // 서버 화면과 어긋나지 않게 첫 화면은 첫 번째 캐릭터, 그 뒤로 고른 캐릭터
  const isClient = useIsClient();
  const [pick] = useState(() => Math.floor(Math.random() * characters.length));
  const character = characters[isClient ? pick : 0];

  return (
    <main
      className="flex min-h-dvh flex-col items-center justify-center gap-7 bg-[#f4f1ff]"
      role="status"
    >
      <div className="flex flex-col items-center gap-2">
        <div className="flex h-[158px] w-[150px] justify-center motion-safe:animate-float">
          <Image src={character} alt="" priority draggable={false} className="h-[158px] w-auto" />
        </div>
        <Image
          src={shadowImage}
          alt=""
          draggable={false}
          className="h-2.5 w-[88px] motion-safe:animate-float-shadow"
        />
      </div>
      <div className="flex flex-col items-center gap-2">
        <p className="text-lead font-bold tracking-[-0.4px] text-gray-900">
          회식방 여는 중
          <span aria-hidden>
            {[0, 1, 2].map((index) => (
              <span
                key={index}
                className="inline-block motion-safe:animate-wave-dot"
                style={{ animationDelay: `${index * 0.15}s` }}
              >
                .
              </span>
            ))}
          </span>
        </p>
        <p className="text-label text-gray-600">친구들이 먼저 자리 잡고 있어요</p>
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
  if (state.status === "notFound") return <RoomNotFound />;
  if (state.status === "error") return <RoomLoadError message={state.message} onRetry={retry} />;
  if (state.status === "loading") return <RoomLoading />;
  return children(state.room);
}
