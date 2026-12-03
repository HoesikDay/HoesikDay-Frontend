"use client";

import { useCallback, useEffect, useState } from "react";

const SHOW_MS = 2000;

/**
 * 잠깐 떴다 사라지는 안내 (예: 초대 링크를 복사했어요).
 * const [toast, showToast] = useToast(); → showToast("문구") → <Toast message={toast} />
 */
export function useToast(initial: string | null = null) {
  // 같은 문구를 다시 띄워도 타이머가 새로 돌도록 매번 새 객체로 둔다
  const [toast, setToast] = useState<{ message: string } | null>(
    initial ? { message: initial } : null,
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), SHOW_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const show = useCallback((message: string) => setToast({ message }), []);
  return [toast?.message ?? null, show] as const;
}

/** 하단 버튼 바로 위에 뜨는 검은 안내 상자 */
export default function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(96px+env(safe-area-inset-bottom))] z-50 mx-auto flex w-full max-w-app justify-center px-[58px]"
    >
      <p className="flex min-h-12 animate-fade-in items-center rounded-xl bg-gray-800 px-5 py-3 text-center text-sub font-medium text-white">
        {message}
      </p>
    </div>
  );
}
