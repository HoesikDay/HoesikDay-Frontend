import { clearToken, getToken } from "./token";

/**
 * 백엔드 API 공통 함수.
 * - 성공 응답 `{ success: true, data }` → data만 돌려준다 (값이 없는 API는 null)
 * - 실패 응답 `{ code, message }` → ApiError로 던진다. 분기는 code로, message는 그대로 보여 줘도 된다
 * - 응답이 timeoutMs(기본 10초) 안에 끝나지 않으면 요청을 끊고 ApiError(TIMEOUT)로 던진다
 * - 실시간 갱신(SSE)은 이 함수를 쓰지 않는다 (연결을 계속 열어 두므로 시간 제한이 없어야 한다)
 */
export const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

/** 서버에 닿지 못했거나 응답을 읽지 못했을 때 보여 줄 문구 */
const FALLBACK_MESSAGE = "잠시 후 다시 시도해 주세요.";

/** 기본 시간 제한. 서버가 응답하지 않아도 로딩이 끝없이 이어지지 않게 한다 */
const DEFAULT_TIMEOUT_MS = 10_000;
const TIMEOUT_MESSAGE = "응답이 늦어요. 잠시 후 다시 시도해 주세요.";

/** 토큰이 틀렸을 때 보낼 곳. 처음 쓰는 사람처럼 홈에서 다시 시작한다 */
const UNAUTHORIZED_REDIRECT = "/";

export class ApiError extends Error {
  constructor(
    /** HTTP 상태 코드. 서버에 닿지 못했으면 0 */
    public readonly status: number,
    /** 백엔드 에러 코드 (예: ROOM_404). 서버에 닿지 못했으면 NETWORK, 시간 제한을 넘기면 TIMEOUT */
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ApiOptions = Omit<RequestInit, "body" | "signal"> & {
  /** 요청 본문. 객체를 넘기면 JSON으로 바꿔 보낸다 */
  body?: unknown;
  /** 시간 제한 (ms). 응답 본문을 다 읽을 때까지 센다. 기본 10초 */
  timeoutMs?: number;
};

export async function api<T>(
  path: string,
  { body, headers, timeoutMs = DEFAULT_TIMEOUT_MS, ...init }: ApiOptions = {},
): Promise<T> {
  const token = getToken();
  // 시간이 지나면 요청(본문 읽기 포함)을 끊는다
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const timedOut = () => new ApiError(0, "TIMEOUT", TIMEOUT_MESSAGE);

  let res: Response;
  let json: { code?: string; message?: string; data?: unknown } | null;
  try {
    try {
      res = await fetch(BASE_URL + path, {
        ...init,
        signal: controller.signal,
        headers: {
          ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...headers,
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw controller.signal.aborted ? timedOut() : new ApiError(0, "NETWORK", FALLBACK_MESSAGE);
    }
    json = await res.json().catch(() => null);
    // 본문을 읽다가 끊겼으면 (json이 null) 시간 제한으로 본다
    if (controller.signal.aborted) throw timedOut();
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    // 토큰을 보냈는데 401이면 틀린 토큰이다. 지우고 처음 쓰는 사람처럼 다시 시작한다
    if (res.status === 401 && token) {
      clearToken();
      window.location.replace(UNAUTHORIZED_REDIRECT);
    }
    throw new ApiError(res.status, json?.code ?? "UNKNOWN", json?.message ?? FALLBACK_MESSAGE);
  }

  return (json?.data ?? null) as T;
}

/** 삭제됐거나, 나갔거나, 참여하지 않은 회식이라 "없는 회식" 화면을 보여 줘야 하는 에러인지 */
export function isRoomNotFound(error: unknown) {
  return error instanceof ApiError && error.code === "ROOM_404";
}

/** 이미 참여한 회식에 다시 참여하려 해서 회식방으로 보내면 되는 에러인지 */
export function isAlreadyJoined(error: unknown) {
  return error instanceof ApiError && error.code === "ROOM_409";
}

/** 사용자에게 보여 줄 문구. ApiError가 아니면 기본 안내 문구 */
export function errorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : FALLBACK_MESSAGE;
}
