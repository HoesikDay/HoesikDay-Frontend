import type { MeetingType } from "@/types/meeting";

import type { MeetingDraft } from "./types";

/**
 * 작성 중인 회식을 sessionStorage에 저장해 새로고침해도 유지한다.
 * sessionStorage는 브라우저 탭 하나에만 남는 저장소라, 탭을 닫으면 사라진다.
 */
const STORAGE_KEY = "hoesikday:create-meeting:v1";

export interface SavedDraft {
  /** 종류를 아직 안 골랐으면 null */
  pickedType: MeetingType | null;
  draft: MeetingDraft;
}

export function loadDraft(): SavedDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedDraft) : null;
  } catch {
    // 저장된 값이 깨졌거나 저장소를 못 쓰는 환경(사파리 개인 정보 보호 모드 등)이면 처음부터
    return null;
  }
}

export function saveDraft(saved: SavedDraft) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // 저장 못 해도 화면은 그대로 쓸 수 있으니 무시
  }
}

export function clearDraft() {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // 무시
  }
}
