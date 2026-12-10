"use client";

import { useEffect, useState } from "react";

import { errorMessage, isRoomNotFound } from "@/lib/api";

export type InviteLoadState<T> =
  | { status: "loading" }
  /** 없는 초대 코드 (ROOM_404) */
  | { status: "notFound" }
  | { status: "error"; message: string }
  | { status: "ready"; data: T };

/**
 * 초대 링크 화면이 처음 들어올 때 서버에서 불러오기.
 * load는 화면 밖(모듈)에 만든 함수를 넘긴다 (화면이 다시 그려질 때마다 새로 부르지 않게).
 * 돌려주는 retry를 부르면 다시 불러온다
 */
export function useInviteLoad<T>(code: string, load: (code: string) => Promise<T>) {
  const [state, setState] = useState<InviteLoadState<T>>({ status: "loading" });
  // "다시 시도"를 누르면 1 늘려서 아래 effect를 다시 돌린다
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    load(code).then(
      (data) => !ignore && setState({ status: "ready", data }),
      (error) =>
        !ignore &&
        setState(
          isRoomNotFound(error)
            ? { status: "notFound" }
            : { status: "error", message: errorMessage(error) },
        ),
    );
    return () => {
      ignore = true;
      // Next.js는 떠난 화면을 숨겨 뒀다 다시 보여준다. 다시 들어오면 새로 불러오도록 비워 둔다
      setState({ status: "loading" });
    };
  }, [code, load, attempt]);

  return [state, () => setAttempt((count) => count + 1)] as const;
}
