import { loadSession, removeSession, saveSession } from "@/lib/sessionStore";
import type { MeetingType } from "@/types/meeting";

import type { ReadyDraft } from "./roomRequest";
import type { MeetingDraft } from "./types";

/** 작성 중인 회식을 sessionStorage에 저장해 새로고침해도 유지한다 (탭을 닫으면 사라짐) */
const STORAGE_KEY = "hoesikday:create-meeting:v3";

export interface SavedDraft {
  /** 종류를 아직 안 골랐으면 null */
  pickedType: MeetingType | null;
  draft: MeetingDraft;
}

export const loadDraft = () => loadSession<SavedDraft>(STORAGE_KEY);
export const saveDraft = (saved: SavedDraft) => saveSession(STORAGE_KEY, saved);
export const clearDraft = () => removeSession(STORAGE_KEY);

/** 회식을 만들 수 있을 만큼 다 채운 값. 종류·이름·회사 주소가 하나라도 없으면 null */
export function loadReadyDraft(): ReadyDraft | null {
  const saved = loadDraft();
  if (!saved?.pickedType || !saved.draft.name.trim() || !saved.draft.address) return null;
  return { ...saved.draft, address: saved.draft.address };
}

/* ── 회식을 다 만든 횟수 ──
 * Next.js는 회식 만들기 화면을 지우지 않고 숨겨 둔다 (입력값도 그대로).
 * 다 만든 뒤 뒤로가기로 돌아와 같은 회식을 또 만들지 않도록, 화면이 이 숫자를 key로 써서 처음 상태로 다시 그린다 */
let finishedCount = 0;
const listeners = new Set<() => void>();

export const getFinishedCount = () => finishedCount;
export function subscribeFinished(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** 회식을 다 만들었을 때: 저장해 둔 입력값을 지우고 회식 만들기 화면을 처음 상태로 */
export function finishDraft() {
  clearDraft();
  finishedCount += 1;
  listeners.forEach((listener) => listener());
}
