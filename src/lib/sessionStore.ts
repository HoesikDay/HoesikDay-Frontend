/**
 * sessionStorage에 값을 JSON으로 저장한다 (입력 중인 화면을 새로고침해도 유지하는 용도).
 * sessionStorage는 브라우저 탭 하나에만 남는 저장소라, 탭을 닫으면 사라진다.
 * 저장소를 못 쓰는 환경(사파리 개인 정보 보호 모드 등)이어도 화면은 그대로 쓸 수 있게 오류는 무시한다
 */
export function loadSession<T>(key: string): T | null {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function saveSession(key: string, value: unknown) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 저장 못 해도 화면은 그대로 쓸 수 있으니 무시
  }
}

export function removeSession(key: string) {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // 무시
  }
}
