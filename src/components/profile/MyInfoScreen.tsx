"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { errorMessage } from "@/lib/api";
import { toProfile } from "@/lib/profileMapper";
import { getToken } from "@/lib/token";
import { getMyInfo } from "@/lib/userApi";
import type { Profile } from "@/types/profile";

import EditProfileScreen from "./EditProfileScreen";
import { emptyProfile, loadProfile, saveProfile } from "./profileStorage";
import { ProfileError, ProfileLoading } from "./ProfileStatus";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; profile: Profile };

/** 토큰이 있으면 서버의 내 정보, 없으면(아직 사용자를 안 만듦) 이 기기에 저장된 정보 */
async function fetchProfile(): Promise<Profile> {
  if (!getToken()) return loadProfile() ?? emptyProfile;
  return toProfile(await getMyInfo());
}

/**
 * /me — 홈의 내 정보 아이콘으로 들어오는 내 정보 수정.
 * 회식 참여 중이 아니라 회사 줄은 없고, 하단 버튼은 "저장하기"
 */
export default function MyInfoScreen() {
  const router = useRouter();
  const [state, setState] = useState<LoadState>({ status: "loading" });
  // "다시 시도"를 누르면 1 늘려서 아래 effect를 다시 돌린다
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    fetchProfile().then(
      (profile) => !ignore && setState({ status: "ready", profile }),
      (error) => !ignore && setState({ status: "error", message: errorMessage(error) }),
    );
    return () => {
      ignore = true;
      // Next.js는 떠난 화면을 숨겨 뒀다 다시 보여준다. 다시 들어오면 새로 불러오도록 비워 둔다
      setState({ status: "loading" });
    };
  }, [attempt]);

  const goBack = () => router.back();

  if (state.status === "loading") return <ProfileLoading onBack={goBack} />;
  if (state.status === "error") {
    return (
      <ProfileError
        message={state.message}
        onBack={goBack}
        onRetry={() => setAttempt((count) => count + 1)}
      />
    );
  }
  return <MyInfoForm initial={state.profile} onDone={goBack} />;
}

function MyInfoForm({ initial, onDone }: { initial: Profile; onDone: () => void }) {
  return (
    <EditProfileScreen
      initial={initial}
      submitLabel="저장하기"
      onBack={onDone}
      onSubmit={(profile) => {
        saveProfile(profile);
        onDone();
      }}
    />
  );
}
