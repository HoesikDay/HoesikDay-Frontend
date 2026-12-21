import { useCallback, useEffect, useState } from "react";

import { errorMessage } from "@/lib/api";

export type LoadState<T> =
  | { status: "loading" }
  /** message: 화면에 보여 줄 서버 문구. error: 오류 종류를 따로 구분할 때 (예: 없는 초대 코드) */
  | { status: "error"; message: string; error: unknown }
  | { status: "ready"; data: T };

/**
 * 화면에 들어올 때 서버에서 불러오기. 돌려주는 retry를 부르면("다시 시도") 다시 불러온다.
 * - 화면을 떠난 뒤 늦게 온 응답은 무시한다
 * - Next.js는 떠난 화면을 숨겨 뒀다 다시 보여 준다. 다시 들어오면 새로 불러오도록 떠날 때 비워 둔다
 *
 * load는 그릴 때마다 새로 만들지 않는다 (파일 바깥의 함수나 useCallback). 바뀌면 다시 불러온다
 */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<LoadState<T>>({ status: "loading" });
  // retry를 부르면 1 늘려서 아래 effect를 다시 돌린다
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    load().then(
      (data) => !ignore && setState({ status: "ready", data }),
      (error) => !ignore && setState({ status: "error", message: errorMessage(error), error }),
    );
    return () => {
      ignore = true;
      setState({ status: "loading" });
    };
  }, [load, attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  return [state, retry] as const;
}
