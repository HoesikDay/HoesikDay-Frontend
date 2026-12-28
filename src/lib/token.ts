/**
 * 기기 토큰 저장소.
 * 회원가입이 없어서, 처음 내 정보를 저장할 때(POST /api/users) 받은 토큰을 이 브라우저에 보관하고
 * 이후 모든 요청에 붙인다. 서버는 토큰 원문을 저장하지 않으니 잃으면 다시 받을 수 없다.
 */
const TOKEN_KEY = "hoesikday.token";

/** 저장된 토큰. 없거나 서버에서 그리는 중이면 null */
export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string) {
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // 저장소를 못 쓰는 브라우저(사생활 보호 모드 등)면 이번 방문 동안만 못 쓴다
  }
}

export function clearToken() {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // 지울 수 없으면 그대로 둔다
  }
}
