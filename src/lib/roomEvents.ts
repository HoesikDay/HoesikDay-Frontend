import { BASE_URL } from "./api";
import { getToken } from "./token";

/**
 * 회식방 실시간 갱신 (SSE): GET /api/rooms/{roomId}/events
 *
 * 다른 멤버(또는 내 다른 탭)가 무언가 바꾸면 "무엇이 바뀌었는지" 종류만 온다. 데이터는 없어서 받으면 해당 API를 다시 부른다.
 * 브라우저 기본 EventSource는 Authorization 헤더를 못 보내서, fetch로 연결해 스트림을 직접 읽는다 (토큰은 주소에 넣지 않는다).
 *
 * - 연결될 때마다 onOpen (끊긴 동안 온 이벤트는 다시 오지 않아서, 다시 연결되면 전부 다시 불러와야 한다)
 * - 서버가 30분마다 연결을 닫는다 → 바로 다시 연결
 * - 서버에 닿지 못하면 조금씩 더 기다렸다 다시 연결 (1초 → 2초 → 4초 … 최대 30초)
 * - 탭이 숨겨지면 끊고, 다시 보이면 연결한다 (보지 않는 동안 연결을 들고 있지 않게)
 * - 404(참여 중이 아님: 나갔거나 내보내졌거나 삭제된 회식)면 onGone 후 멈춘다. 401(틀린 토큰)이면 그냥 멈춘다
 */

/** 서버가 보내는 이벤트 종류 */
export type RoomEventType =
  | "CONNECTED"
  | "ROOM_UPDATED"
  | "MEMBERS_CHANGED"
  | "DATE_OPTIONS_CHANGED"
  | "VENUE_CANDIDATES_CHANGED"
  | "CONFIRMATION_CHANGED"
  | "ROOM_DELETED";

export interface RoomEventHandlers {
  /** 연결됐다 (처음 + 다시 연결될 때마다) */
  onOpen: () => void;
  onEvent: (type: RoomEventType) => void;
  /** 참여 중인 회식이 아니다 (404) */
  onGone: () => void;
}

const MAX_RETRY_DELAY = 30_000;

/** 연결 한 번의 결과. 서버에 닿지 못하거나 다른 에러면 throw */
type OpenResult = "closed" | "gone" | "unauthorized";

/** 연결을 시작하고, 끊는 함수를 돌려준다 */
export function connectRoomEvents(roomId: number, handlers: RoomEventHandlers) {
  let stopped = false;
  let controller: AbortController | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | null = null;
  let failures = 0;

  const schedule = (delay: number) => {
    if (stopped || retryTimer) return;
    retryTimer = setTimeout(connect, delay);
  };

  async function connect() {
    retryTimer = null;
    if (stopped || controller || document.hidden) return;
    const current = new AbortController();
    controller = current;

    let result: OpenResult | "error";
    try {
      result = await open(roomId, current.signal, handlers, () => (failures = 0));
    } catch {
      result = "error";
    }
    if (controller === current) controller = null;
    // 일부러 끊었으면(탭 숨김·화면 떠남) 여기서 끝
    if (stopped || current.signal.aborted) return;

    if (result === "gone") {
      stop();
      handlers.onGone();
    } else if (result === "unauthorized") {
      stop();
    } else if (result === "closed") {
      // 서버가 정상으로 닫았다 (30분) → 바로 다시
      schedule(0);
    } else {
      failures += 1;
      schedule(Math.min(1000 * 2 ** (failures - 1), MAX_RETRY_DELAY));
    }
  }

  const onVisibilityChange = () => {
    if (document.hidden) {
      controller?.abort();
      controller = null;
    } else {
      schedule(0);
    }
  };

  function stop() {
    stopped = true;
    controller?.abort();
    controller = null;
    if (retryTimer) clearTimeout(retryTimer);
    retryTimer = null;
    document.removeEventListener("visibilitychange", onVisibilityChange);
  }

  document.addEventListener("visibilitychange", onVisibilityChange);
  connect();
  return stop;
}

async function open(
  roomId: number,
  signal: AbortSignal,
  { onOpen, onEvent }: RoomEventHandlers,
  onConnected: () => void,
): Promise<OpenResult> {
  const token = getToken();
  const res = await fetch(`${BASE_URL}/api/rooms/${roomId}/events`, {
    headers: {
      Accept: "text/event-stream",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: "no-store",
    signal,
  });
  if (res.status === 404) return "gone";
  if (res.status === 401) return "unauthorized";
  if (!res.ok || !res.body) throw new Error(`SSE ${res.status}`);

  onConnected();
  onOpen();
  await readEvents(res.body, onEvent);
  return "closed";
}

/**
 * SSE 스트림을 읽어 이벤트 종류를 넘긴다. 형식:
 *   event: VENUE_CANDIDATES_CHANGED
 *   data: {"type":"VENUE_CANDIDATES_CHANGED"}
 *   (빈 줄 = 이벤트 끝)
 * ":"로 시작하는 줄(:heartbeat)은 연결 유지용이라 무시한다
 */
async function readEvents(
  body: ReadableStream<Uint8Array>,
  onEvent: (type: RoomEventType) => void,
) {
  const reader = body.getReader();
  // 글자가 두 조각에 걸쳐 와도 깨지지 않게 이어서 푼다
  const decoder = new TextDecoder();
  let buffer = "";
  let event = "";
  let data = "";

  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\r\n|\r|\n/);
    // 마지막 조각은 아직 줄이 안 끝났을 수 있으니 다음에 이어 붙인다
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (line === "") {
        const type = event || typeFromData(data);
        if (type) onEvent(type as RoomEventType);
        event = "";
        data = "";
      } else if (line.startsWith("event:")) {
        event = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        data += line.slice(5).trim();
      }
    }
  }
}

/** event 줄이 없을 때를 대비해 data의 type을 본다 */
function typeFromData(data: string): string {
  try {
    return (JSON.parse(data) as { type?: string }).type ?? "";
  } catch {
    return "";
  }
}
