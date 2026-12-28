"use client";

import { useEffect, useRef, useState } from "react";

interface PullToRefreshOptions {
  /** 이만큼(px) 이상 당겼다 놓으면 새로고침 */
  threshold: number;
  /** 최대로 당겨지는 거리(px) */
  maxDistance: number;
  /** 손가락으로 당기기 시작한 순간 한 번 호출 */
  onPullStart?: () => void;
  /** 충분히 당겼다 놓았을 때 호출. 화면은 기다리지 않고 바로 올라간다 */
  onRefresh: () => void;
}

/** 손가락이 움직인 거리 대비 화면이 따라오는 비율 (고무줄처럼 덜 따라오게) */
const RESISTANCE = 0.6;
/** 이만큼 움직여야 가로/세로 방향을 판단한다 */
const DIRECTION_LOCK_PX = 6;

/**
 * 화면 맨 위에서 아래로 당기면 내용이 따라 내려오고, 충분히 당겼다 놓으면 새로고침한다.
 * 모바일(터치)과 PC(마우스 드래그) 둘 다 동작한다.
 *
 * @returns distance: 지금 내려온 거리(px), isDragging: 손가락으로 끄는 중인지
 */
export function usePullToRefresh(options: PullToRefreshOptions) {
  const [distance, setDistance] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // 이벤트 리스너는 한 번만 등록하고, 최신 옵션은 ref로 읽는다
  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  });

  useEffect(() => {
    let start: { x: number; y: number } | null = null;
    /** undecided: 방향 판단 전 / pull: 당기는 중 / ignore: 가로 스와이프 등 상관없는 동작 */
    let mode: "undecided" | "pull" | "ignore" = "ignore";
    let current = 0;

    const begin = (x: number, y: number) => {
      // 스크롤이 맨 위일 때만 당기기 시작할 수 있다
      if (window.scrollY > 0) return;
      start = { x, y };
      mode = "undecided";
    };

    const move = (x: number, y: number, event: Event) => {
      if (!start || mode === "ignore") return;
      const dx = x - start.x;
      const dy = y - start.y;

      if (mode === "undecided") {
        if (Math.abs(dx) < DIRECTION_LOCK_PX && Math.abs(dy) < DIRECTION_LOCK_PX) return;
        // 위로 밀거나 옆으로 밀면 당기기가 아니다 (일반 스크롤 / 카드 스와이프)
        if (dy <= 0 || Math.abs(dx) > Math.abs(dy)) {
          mode = "ignore";
          return;
        }
        mode = "pull";
        setIsDragging(true);
        optionsRef.current.onPullStart?.();
      }

      // 브라우저가 페이지를 스크롤하지 않도록 막는다
      if (event.cancelable) event.preventDefault();
      current = Math.min(Math.max(dy, 0) * RESISTANCE, optionsRef.current.maxDistance);
      setDistance(current);
    };

    const end = () => {
      const wasPulling = mode === "pull";
      start = null;
      mode = "ignore";
      if (!wasPulling) return;

      // 놓는 순간 바로 제자리로 올라간다 (멈춰 있지 않음)
      setIsDragging(false);
      const pulledEnough = current >= optionsRef.current.threshold;
      current = 0;
      setDistance(0);

      // 충분히 당겼다면 새로고침은 뒤에서 따로 진행
      if (pulledEnough) optionsRef.current.onRefresh();
    };

    const onTouchStart = (e: TouchEvent) => begin(e.touches[0].clientX, e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => move(e.touches[0].clientX, e.touches[0].clientY, e);
    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 0) begin(e.clientX, e.clientY);
    };
    const onMouseMove = (e: MouseEvent) => move(e.clientX, e.clientY, e);

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    // preventDefault를 쓰려면 passive: false 여야 한다
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", end);
    window.addEventListener("touchcancel", end);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", end);

    // 모바일 브라우저의 기본 "당겨서 새로고침"과 겹치지 않게 끈다
    const html = document.documentElement;
    const previousOverscroll = html.style.overscrollBehaviorY;
    html.style.overscrollBehaviorY = "none";

    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", end);
      window.removeEventListener("touchcancel", end);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", end);
      html.style.overscrollBehaviorY = previousOverscroll;
    };
  }, []);

  return { distance, isDragging };
}
