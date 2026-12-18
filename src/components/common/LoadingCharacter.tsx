"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import characterImage from "@/assets/images/loading/character.svg";
import shadowImage from "@/assets/images/loading/shadow.svg";

/**
 * 이 시간 안에 끝나는 로딩은 로딩 화면을 보여 주지 않는다.
 * 빨리 끝나는데 로딩 화면이 번쩍 나타났다 사라지면 오히려 거슬려서
 */
const SHOW_AFTER_MS = 400;

/** 그린 지 SHOW_AFTER_MS가 지나야 true */
function useShowAfterDelay() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setShow(true), SHOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);
  return show;
}

/** 불러오는 중 화면 전체 (Figma 12-02B): 연보라 배경 가운데 둥실 캐릭터 */
export function LoadingScreen({ title, description }: { title: string; description?: string }) {
  const show = useShowAfterDelay();
  // 기다리는 동안은 빈 흰 화면 (연보라 배경도 번쩍이지 않게)
  if (!show) return <main className="min-h-dvh bg-white" aria-busy />;
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#f4f1ff]">
      <LoadingCharacter title={title} description={description} delayed={false} />
    </main>
  );
}

/**
 * 불러오는 중 표시: 캐릭터 + 그림자 + "○○ 중..." + 설명 (Figma 12-02B).
 * 캐릭터가 둥실둥실 떠다니고, 제목 뒤의 점 세 개가 물결처럼 차례로 튄다.
 * 움직임 줄이기를 켠 기기에서는 멈춰 있다 (motion-safe)
 */
export default function LoadingCharacter({
  title,
  description,
  className = "",
  delayed = true,
}: {
  /** 점(...) 앞 문구. 예: "회식방 여는 중" */
  title: string;
  description?: string;
  className?: string;
  /** true(기본)면 잠깐 기다렸다가 보인다. LoadingScreen은 자기가 이미 기다려서 false */
  delayed?: boolean;
}) {
  const waited = useShowAfterDelay();
  // 기다리는 동안은 자리만 비워 둔다
  if (delayed && !waited) return <div className={className} aria-busy />;
  return (
    <div className={`flex flex-col items-center gap-7 ${className}`} role="status">
      <div className="flex flex-col items-center gap-2">
        <div className="flex h-[158px] w-[150px] justify-center motion-safe:animate-float">
          <Image
            src={characterImage}
            alt=""
            loading="eager"
            draggable={false}
            className="h-[158px] w-auto"
          />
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
