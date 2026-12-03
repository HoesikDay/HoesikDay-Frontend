import type { Profile } from "@/types/profile";

/**
 * 내 정보를 이 기기(localStorage)에 저장한다.
 * localStorage는 탭을 닫아도 남아서, 다음 회식에 "지난번 정보로 참여할까요?"를 보여줄 수 있다.
 * TODO: 저장 API(PATCH /users/me)가 생기면 서버에도 저장 (별도 이슈)
 */
const STORAGE_KEY = "hoesikday:profile:v1";

export const emptyProfile: Profile = {
  name: "",
  home: null,
  dislikes: [],
  customDislike: "",
  drinks: true,
};

/** 저장된 내 정보. 없거나 못 읽으면 null */
export function loadProfile(): Profile | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? { ...emptyProfile, ...(JSON.parse(raw) as Partial<Profile>) } : null;
  } catch {
    return null;
  }
}

export function saveProfile(profile: Profile) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...profile, name: profile.name.trim() }),
    );
  } catch {
    // 저장 못 해도 이번 참여는 그대로 진행
  }
}
