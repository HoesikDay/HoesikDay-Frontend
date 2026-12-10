import type { Station } from "@/types/location";

import { api } from "./api";

/** 사용자·내 정보 API */

/** 못 먹는 음식 코드 */
export type DietCode =
  "SEAFOOD" | "CRUSTACEAN" | "RAW" | "SPICY" | "PORK" | "BEEF" | "DAIRY" | "VEGAN";

/** GET /api/users/me 응답 */
export interface MyInfoResponse {
  userId: number;
  name: string;
  /** STA = 근처역, ADD = 주소. 집을 안 정했으면 STA이고 집 항목이 모두 null */
  homeType: "STA" | "ADD";
  homeStation: Station | null;
  homeRoadAddress: string | null;
  homeAddressKey: string | null;
  /** 집이 주소일 때 서버가 계산한 가까운 역 (10km 안에 없으면 null) */
  homeNearestStation: Station | null;
  dietTags: { code: DietCode; label: string }[];
  dietNote: string | null;
  drinks: boolean;
  /** 다음 회식에 미리 채울 회사 (아직 없으면 null) */
  officeRoadAddress: string | null;
  officeAddressKey: string | null;
}

/**
 * 내 정보를 만들거나 고칠 때 보내는 항목.
 * 집은 근처역(homeStationId)과 주소(homeRoadAddress + homeAddressKey) 중 하나만 보낸다
 */
export interface MyInfoRequest {
  name: string;
  homeStationId?: number;
  homeRoadAddress?: string;
  homeAddressKey?: string;
  /** 하나만 바꿔도 전체 목록을 보낸다. 없으면 [] */
  dietTags: DietCode[];
  /** 직접 입력. null이면 지운다 */
  dietNote: string | null;
  drinks: boolean;
}

/** 사용자 만들기 (토큰 없이 부른다). token은 이 응답에서 한 번만 온다 */
export function createUser(body: MyInfoRequest) {
  return api<{ userId: number; token: string }>("/api/users", { method: "POST", body });
}

export function getMyInfo() {
  return api<MyInfoResponse>("/api/users/me");
}

/** 내 정보 수정. 보낸 항목만 바뀌니 바꾼 항목만 넣는다. 바뀐 내 정보 전체를 돌려준다 */
export function updateMyInfo(body: Partial<MyInfoRequest>) {
  return api<MyInfoResponse>("/api/users/me", { method: "PATCH", body });
}
