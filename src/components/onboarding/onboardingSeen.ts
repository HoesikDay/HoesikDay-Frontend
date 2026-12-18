import { useSyncExternalStore } from "react";

/**
 * 서비스에 들어올 때마다 온보딩을 한 번 보여 주기 위한 표시.
 * sessionStorage는 탭(앱)을 닫으면 지워진다 → 새로 들어오면 다시 온보딩부터.
 * 같은 탭 안에서 홈으로 돌아올 때는 다시 띄우지 않는다 (온보딩 → 홈 → 온보딩 반복 방지)
 */
const KEY = "hoesikday:onboarding-seen";

export function markOnboardingSeen() {
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    // 저장소를 못 쓰는 환경이면 표시 없이 넘어간다
  }
}

function readSeen() {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    // 저장소를 못 쓰면 온보딩을 본 것으로 친다 (홈을 못 여는 일이 없게)
    return true;
  }
}

const subscribe = () => () => {};

/** 서버에서 그릴 때는 아직 모른다(null). 브라우저에서는 이번 방문에 온보딩을 봤는지 */
export function useOnboardingSeen(): boolean | null {
  return useSyncExternalStore(subscribe, readSeen, () => null);
}
