import { toMyInfoChanges, toMyInfoRequest, toProfile } from "@/lib/profileMapper";
import { getToken, setToken } from "@/lib/token";
import { createUser, getMyInfo, updateMyInfo } from "@/lib/userApi";
import type { Profile } from "@/types/profile";

import { emptyProfile, loadProfile, saveProfile } from "./profileStorage";

/**
 * 저장된 내 정보. 한 번도 저장한 적이 없으면 null.
 * 토큰이 있으면 서버에서, 없으면(아직 사용자를 안 만듦) 이 기기에서 읽는다
 */
export async function fetchMyProfile(): Promise<Profile | null> {
  return getToken() ? toProfile(await getMyInfo()) : loadProfile();
}

/**
 * 내 정보를 서버에 저장.
 * - 토큰이 없으면 사용자를 만들고 토큰을 이 기기에 저장한다
 * - 토큰이 있으면 저장돼 있던 값(before)과 비교해 바뀐 항목만 보낸다. 바뀐 게 없으면 부르지 않는다
 */
export async function storeMyProfile(before: Profile | null, profile: Profile) {
  if (getToken()) {
    const changes = toMyInfoChanges(before ?? emptyProfile, profile);
    if (Object.keys(changes).length > 0) await updateMyInfo(changes);
  } else {
    const { token } = await createUser(toMyInfoRequest(profile));
    setToken(token);
  }
  // 아직 서버와 연결하지 않은 화면(초대 참여, 회식방, 가는 길)이 읽도록 이 기기에도 남긴다
  saveProfile(profile);
}
