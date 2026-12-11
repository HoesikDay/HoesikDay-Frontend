"use client";

import Image from "next/image";
import { useEffect, useSyncExternalStore } from "react";

import character2 from "@/assets/images/loading/character-2.svg";
import character3 from "@/assets/images/loading/character-3.svg";
import character6 from "@/assets/images/loading/character-6.svg";
import shadowImage from "@/assets/images/loading/shadow.svg";

/** 로딩 캐릭터 (Figma 12-02B·C·D) */
const characters = [character2, character3, character6];

/**
 * 로딩 화면이 뜰 때 캐릭터 하나를 무작위로 고르고, 그 로딩 화면이 끝날 때까지 같은 캐릭터를 쓴다.
 * 서버에서는 무작위 값을 쓸 수 없어서(Next.js 미리 그리기) 아직 고르지 않음(null) → 캐릭터 자리를 비워 둔다
 */
let picked: number | null = null;
const pickOnClient = () => (picked ??= Math.floor(Math.random() * characters.length));
const pickOnServer = () => null;
const subscribeNothing = () => () => {};

/** 불러오는 중 화면 전체 (Figma 12-02B·C·D): 연보라 배경 가운데 둥실 캐릭터 */
export function LoadingScreen({ title, description }: { title: string; description?: string }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#f4f1ff]">
      <LoadingCharacter title={title} description={description} />
    </main>
  );
}

/**
 * 불러오는 중 표시: 캐릭터 + 그림자 + "○○ 중..." + 설명 (Figma 12-02B·C·D).
 * 캐릭터가 둥실둥실 떠다니고, 제목 뒤의 점 세 개가 물결처럼 차례로 튄다.
 * 움직임 줄이기를 켠 기기에서는 멈춰 있다 (motion-safe)
 */
export default function LoadingCharacter({
  title,
  description,
  className = "",
}: {
  /** 점(...) 앞 문구. 예: "회식방 여는 중" */
  title: string;
  description?: string;
  className?: string;
}) {
  // 서버가 그린 첫 화면은 캐릭터 자리가 비어 있고, 브라우저에서 고른 캐릭터 하나만 나타난다 (도중에 바뀌지 않음)
  const pick = useSyncExternalStore(subscribeNothing, pickOnClient, pickOnServer);
  // 로딩 화면이 사라지면 다음 로딩 화면에서 새로 고른다
  useEffect(
    () => () => {
      picked = null;
    },
    [],
  );

  return (
    <div className={`flex flex-col items-center gap-7 ${className}`} role="status">
      <div className="flex flex-col items-center gap-2">
        <div className="flex h-[158px] w-[150px] justify-center motion-safe:animate-float">
          {pick !== null && (
            <Image
              src={characters[pick]}
              alt=""
              priority
              draggable={false}
              className="h-[158px] w-auto animate-fade-in"
            />
          )}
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
          {title}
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
        {description && <p className="text-label text-gray-600">{description}</p>}
      </div>
    </div>
  );
}
