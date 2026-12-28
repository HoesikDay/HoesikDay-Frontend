import { useSyncExternalStore } from "react";

const subscribeNothing = () => () => {};

/**
 * 지금 브라우저에서 그리는 중인지.
 * 서버와 브라우저의 첫 화면(hydration)에서는 false, 그 뒤로는 true.
 * localStorage처럼 브라우저에만 있는 값으로 화면이 달라질 때,
 * false인 동안은 빈 화면을 그려서 서버 화면과 어긋나지(hydration 오류) 않게 한다
 */
export function useIsClient() {
  return useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
}
