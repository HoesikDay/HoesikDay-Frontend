"use client";

import { useCallback } from "react";

import { useLoad } from "@/hooks/useLoad";
import { isRoomNotFound } from "@/lib/api";

export type InviteLoadState<T> =
  | { status: "loading" }
  /** 없는 초대 코드 (ROOM_404) */
  | { status: "notFound" }
  | { status: "error"; message: string }
  | { status: "ready"; data: T };

/**
 * 초대 링크 화면이 처음 들어올 때 서버에서 불러오기 (useLoad + 없는 초대 코드 구분).
 * load는 화면 밖(모듈)에 만든 함수를 넘긴다 (화면이 다시 그려질 때마다 새로 부르지 않게).
 * 돌려주는 retry를 부르면 다시 불러온다
 */
export function useInviteLoad<T>(code: string, load: (code: string) => Promise<T>) {
  const loadCode = useCallback(() => load(code), [code, load]);
  const [state, retry] = useLoad(loadCode);

  let inviteState: InviteLoadState<T> = state;
  if (state.status === "error") {
    inviteState = isRoomNotFound(state.error)
      ? { status: "notFound" }
      : { status: "error", message: state.message };
  }
  return [inviteState, retry] as const;
}
