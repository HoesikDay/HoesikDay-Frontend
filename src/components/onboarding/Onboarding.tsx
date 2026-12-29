"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { markOnboardingSeen } from "./onboardingSeen";
import SplashScreen from "./SplashScreen";
import { onboardingSteps } from "./steps";

const HOME_PATH = "/";
/** 스플래시를 보여주는 시간 */
const SPLASH_DURATION_MS = 2500;
/** 스플래시가 사라지는 시간 (SplashScreen의 duration-800과 맞춘다) */
const SPLASH_FADE_MS = 800;

/** splash: 스플래시 표시 중 → leaving: 사라지는 중 → done: 온보딩만 보임 */
type Phase = "splash" | "leaving" | "done";

/** 지금 몇 번째 장인지는 가로 스크롤 위치로 계산한다 */
const indexOf = (track: HTMLElement) => Math.round(track.scrollLeft / track.clientWidth);

export default function Onboarding() {
  const router = useRouter();
  const trackRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("splash");
  const [activeIndex, setActiveIndex] = useState(0);

  const lastIndex = onboardingSteps.length - 1;

  // 스플래시 타이머: 2.5초 뒤 사라지기 시작 → 0.8초 뒤 완전히 제거
  useEffect(() => {
    if (phase === "done") return;
    const timer = setTimeout(
      () => setPhase(phase === "splash" ? "leaving" : "done"),
      phase === "splash" ? SPLASH_DURATION_MS : SPLASH_FADE_MS,
    );
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    // 온보딩을 연 순간 "이번 방문에 봤다"로 표시 → 홈으로 가도 다시 여기로 오지 않는다
    markOnboardingSeen();
    router.prefetch(HOME_PATH);
  }, [router]);

  // Next는 다른 화면으로 가도 이 화면을 지우지 않고 숨겨 둔다 (cacheComponents).
  // 그래서 "회식날 둘러보기"로 다시 열면 보던 장이 남는다 → 열 때 스크롤, 떠날 때 점 표시를 첫 장으로 되돌린다
  useLayoutEffect(() => {
    trackRef.current?.scrollTo({ left: 0, behavior: "instant" });
    return () => setActiveIndex(0);
  }, []);

  const goHome = useCallback(() => router.replace(HOME_PATH), [router]);

  // 다음(+1) / 이전(-1) 장으로 옆으로 미끄러지듯 이동. 마지막 장 다음은 홈
  const step = useCallback(
    (direction: 1 | -1) => {
      const track = trackRef.current;
      if (!track) return;
      const next = indexOf(track) + direction;
      if (next < 0) return;
      if (next > lastIndex) {
        goHome();
        return;
      }
      track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
    },
    [goHome, lastIndex],
  );

  // 손가락으로 넘기거나 scrollTo로 움직이면 현재 장 번호를 갱신
  const handleScroll = () => {
    const track = trackRef.current;
    // 화면이 숨겨지면 너비가 0이라 몇 번째 장인지 계산할 수 없다
    if (!track || track.clientWidth === 0) return;
    const index = indexOf(track);
    if (index !== activeIndex) setActiveIndex(index);
  };

  // 키보드 ← → 로도 넘길 수 있게
  useEffect(() => {
    if (phase !== "done") return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [phase, step]);

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden bg-primary-25">
      <header className="relative mt-[29px] flex h-[21px] shrink-0 items-center justify-center">
        <ol className="flex items-center gap-1.5" aria-label="온보딩 진행 상태">
          {onboardingSteps.map((item, index) => (
            <li
              key={item.badge}
              aria-current={index === activeIndex ? "step" : undefined}
              className={`h-1.5 rounded-pill transition-all duration-300 ease-standard ${
                index === activeIndex ? "w-[18px] bg-primary" : "w-1.5 bg-primary-100"
              }`}
            />
          ))}
        </ol>
        <button
          type="button"
          onClick={goHome}
          className="absolute right-[26px] text-label text-gray-500"
        >
          건너뛰기
        </button>
      </header>

      {/*
        가로로 나란히 놓인 장들. 터치하면 다음 장으로 미끄러지고, 손가락으로 밀어서 넘길 수도 있다.
        snap: 스크롤이 멈출 때 항상 한 장에 딱 맞춰 선다.
      */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        onClick={() => step(1)}
        className="flex min-h-0 flex-1 cursor-pointer snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {onboardingSteps.map((item, index) => {
          const isActive = phase === "done" && index === activeIndex;
          return (
            <section
              key={item.badge}
              aria-label={item.badge}
              aria-hidden={index !== activeIndex}
              className="flex w-full shrink-0 snap-center flex-col items-center overflow-hidden"
            >
              {/*
                배지 + 문구 + 폰을 한 덩어리로 묶어 화면 맨 아래에 붙인다(mt-auto).
                - Figma 크기(390×797)에서는 남는 공간이 0이라 시안과 똑같은 위치.
                - 화면이 길면 남는 공간이 위로 가서, 문구-폰 간격과 폰이 잘리는 위치는 그대로.
                - 화면이 짧으면 아래로 넘치고 overflow-hidden 때문에 폰이 더 잘린다.
              */}
              <div className="mt-auto flex shrink-0 flex-col items-center">
                <span className="mt-[75px] flex h-7 items-center rounded-pill bg-primary px-[13px] text-caption font-bold text-white">
                  {item.badge}
                </span>
                <h2 className="mt-3 text-center text-[20px] leading-[1.5]">
                  <span className="block font-medium text-gray-800">{item.lead}</span>
                  <span className="block text-title2 text-gray-900">{item.title}</span>
                </h2>

                {/* 폰 목업: Figma에서 보이던 영역(390×544)만 보여주고 아래는 자른다 */}
                <div className="relative mt-7 aspect-[390/544] w-[390px] max-w-full overflow-hidden">
                  {/* 첫 장은 먼저(preload), 나머지 장은 첫 장 다음에 받는다(fetchPriority low) */}
                  <Image
                    src={item.mockup}
                    alt={item.mockupAlt}
                    sizes="390px"
                    {...(index === 0
                      ? { preload: true }
                      : { loading: "eager" as const, fetchPriority: "low" as const })}
                    className="h-auto w-full"
                  />
                  {item.notification && (
                    // 이 장이 보일 때마다 알림 배너가 위에서 내려온다 (위치는 Figma 기준 비율)
                    <Image
                      src={item.notification}
                      alt="알림: 12월 팀 송년회 확정"
                      sizes="370px"
                      loading="eager"
                      fetchPriority="low"
                      className={`absolute top-[4.78%] left-[2.56%] h-auto w-[94.87%] ${
                        isActive ? "animate-noti-in" : ""
                      }`}
                    />
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {phase !== "done" && (
        <SplashScreen
          leaving={phase === "leaving"}
          onSkip={() => setPhase((current) => (current === "splash" ? "leaving" : current))}
        />
      )}
    </main>
  );
}
