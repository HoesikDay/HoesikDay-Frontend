"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

/** 살짝 밀었을 때 드러나는 버튼 너비 (Figma 02-05) */
const ACTION_WIDTH = 88;
/** 이만큼 움직여야 가로/세로 방향을 판단한다 */
const DIRECTION_LOCK_PX = 6;
/** 줄 너비의 절반 이상 밀고 놓으면 버튼을 누른 것과 같다 (Figma 02-06 끝까지 밀기) */
const FULL_SWIPE_RATIO = 0.5;
/** 줄이 왼쪽 끝까지 밀려나가는 애니메이션 시간. 부모는 이만큼 기다렸다가 목록에서 뺀다 */
export const REMOVE_ANIMATION_MS = 250;

interface SwipeableRowProps {
  /** 뒤에 숨어 있는 빨간 버튼 문구 (삭제 / 나가기) */
  actionLabel: string;
  /** 빨간 버튼을 눌렀거나 끝까지 밀었을 때. 부모가 확인창을 띄운다 */
  onAction: () => void;
  /** 확인창에서 "삭제하기/나가기"를 눌러 지워지는 중. 줄이 왼쪽 끝까지 밀려나간다 */
  isRemoving: boolean;
  /** 버튼이 드러난 상태인지. 한 번에 한 줄만 열리도록 부모가 관리한다 */
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

interface DragState {
  x: number;
  y: number;
  /** 끌기 시작할 때의 위치 (열려 있었다면 -88) */
  base: number;
  /** 가로로 끄는 중인지(x), 세로 스크롤인지(y), 아직 모르는지(null) */
  lock: "x" | "y" | null;
  offset: number;
}

/**
 * 왼쪽으로 밀면 뒤에 숨은 빨간 버튼이 드러나는 줄.
 * - 조금 밀고 놓으면: 버튼이 보이는 상태로 멈춤
 * - 끝까지 밀고 놓으면: 버튼을 누른 것과 같음 (부모가 확인창을 띄움)
 * - 확인창에서 확인하면(isRemoving) 줄이 왼쪽으로 밀려나가며 사라짐
 */
export default function SwipeableRow({
  actionLabel,
  onAction,
  isRemoving,
  isOpen,
  onOpenChange,
  children,
}: SwipeableRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  // 방금 옆으로 밀었는지. 손을 뗄 때 생기는 클릭으로 카드(회식방 링크)가 열리지 않게
  const draggedRef = useRef(false);
  const [dragOffset, setDragOffset] = useState<number | null>(null);

  // 버튼이 열린 상태에서 다른 곳을 누르면 닫는다
  useEffect(() => {
    if (!isOpen) return;
    const closeOnOutside = (event: globalThis.PointerEvent) => {
      if (!rowRef.current?.contains(event.target as Node)) onOpenChange(false);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    return () => document.removeEventListener("pointerdown", closeOnOutside);
  }, [isOpen, onOpenChange]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (isRemoving) return;
    const base = isOpen ? -ACTION_WIDTH : 0;
    dragRef.current = { x: event.clientX, y: event.clientY, base, lock: null, offset: base };
    draggedRef.current = false;
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.lock === "y") return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;

    if (!drag.lock) {
      if (Math.abs(dx) < DIRECTION_LOCK_PX && Math.abs(dy) < DIRECTION_LOCK_PX) return;
      drag.lock = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (drag.lock === "y") return;
      draggedRef.current = true;
      // 손가락이 줄 밖으로 나가도 계속 이 줄이 이벤트를 받도록
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    const width = rowRef.current?.offsetWidth ?? 0;
    // 오른쪽으로는 안 밀리고, 왼쪽으로는 줄 너비까지만
    drag.offset = Math.min(0, Math.max(-width, drag.base + dx));
    setDragOffset(drag.offset);
  };

  const handlePointerUp = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag || drag.lock !== "x") return;

    setDragOffset(null);
    const width = rowRef.current?.offsetWidth ?? 0;
    if (drag.offset <= -width * FULL_SWIPE_RATIO) {
      // 확인창이 떠 있는 동안은 버튼이 보이는 상태로 둔다. 취소하면 그대로 열려 있다
      onOpenChange(true);
      onAction();
      return;
    }
    onOpenChange(drag.offset < -ACTION_WIDTH / 2);
  };

  // 카드가 왼쪽으로 밀려나 비게 된 너비. 끄는 중이면 손가락 위치, 아니면 상태에 맞는 값
  const revealed =
    dragOffset !== null
      ? `${-dragOffset}px`
      : isRemoving
        ? "100%"
        : isOpen
          ? `${ACTION_WIDTH}px`
          : "0px";
  // 카드와 빨간 영역이 같은 속도로 함께 움직이도록 같은 애니메이션을 쓴다
  const transition = dragOffset === null ? "0.25s var(--ease-standard)" : "0s";

  return (
    <div ref={rowRef} className="relative overflow-hidden">
      {/*
        빨간 영역은 카드 뒤에 깔지 않고, 카드가 밀려나 빈 오른쪽 자리만큼만 채운다.
        카드와 겹치는 부분이 없어서 가장자리로 빨간 선이 비칠 일이 없다.
        끝까지 밀면 줄 전체가 빨개지고, 문구는 오른쪽(justify-end)에 그대로 있다.
      */}
      <div
        className="absolute inset-y-0 right-0 flex justify-end overflow-hidden bg-red"
        style={{ width: revealed, transition: `width ${transition}` }}
        aria-hidden={!isOpen}
      >
        <button
          type="button"
          tabIndex={isOpen ? 0 : -1}
          onClick={onAction}
          className="w-[88px] shrink-0 text-sub font-bold text-white"
        >
          {actionLabel}
        </button>
      </div>

      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        // PC 마우스로 끌면 브라우저가 링크(카드)를 "끌어다 놓기"로 잡아 pointercancel을 보내고 밀기가 멈춘다.
        // 링크 끌기를 막아서 마우스로도 밀 수 있게 한다
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          // 밀고 놓았거나 버튼이 열린 상태면 카드를 누른 게 아니다 (열린 상태는 누르면 닫기만)
          if (draggedRef.current || isOpen) {
            event.preventDefault();
            event.stopPropagation();
            draggedRef.current = false;
            if (isOpen) onOpenChange(false);
          }
        }}
        // touch-pan-y: 세로 스크롤은 브라우저가, 가로 밀기는 우리가 처리
        // select-none: 마우스로 끌 때 글자가 파랗게 선택되지 않게
        className="relative touch-pan-y bg-white select-none"
        style={{
          transform: revealed === "0px" ? "none" : `translateX(-${revealed})`,
          transition: `transform ${transition}`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
