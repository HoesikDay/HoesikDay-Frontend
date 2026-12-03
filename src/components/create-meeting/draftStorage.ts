import { loadSession, removeSession, saveSession } from "@/lib/sessionStore";
import type { MeetingType } from "@/types/meeting";

import type { MeetingDraft } from "./types";

/** 작성 중인 회식을 sessionStorage에 저장해 새로고침해도 유지한다 (탭을 닫으면 사라짐) */
const STORAGE_KEY = "hoesikday:create-meeting:v1";

export interface SavedDraft {
  /** 종류를 아직 안 골랐으면 null */
  pickedType: MeetingType | null;
  draft: MeetingDraft;
}

export const loadDraft = () => loadSession<SavedDraft>(STORAGE_KEY);
export const saveDraft = (saved: SavedDraft) => saveSession(STORAGE_KEY, saved);
export const clearDraft = () => removeSession(STORAGE_KEY);
