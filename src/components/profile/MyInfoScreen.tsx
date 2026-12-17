"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import Toast, { useToast } from "@/components/common/Toast";
import { errorMessage } from "@/lib/api";
import type { Profile } from "@/types/profile";

import EditProfileScreen from "./EditProfileScreen";
import { fetchMyProfile, storeMyProfile } from "./myProfile";
import NotificationToggle from "./NotificationToggle";
import { emptyProfile } from "./profileStorage";
import { ProfileError, ProfileLoading } from "./ProfileStatus";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; profile: Profile };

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
    fetchMyProfile().then(
      (profile) => !ignore && setState({ status: "ready", profile: profile ?? emptyProfile }),
      (error) => !ignore && setState({ status: "error", message: errorMessage(error) }),
    );
    return () => {
      ignore = true;
      // Next.js는 떠난 화면을 숨겨 뒀다 다시 보여준다. 다시 들어오면 새로 불러오도록 비워 둔다
      setState({ status: "loading" });
    };
  }, [attempt]);

  const goBack = () => router.back();

  if (state.status === "loading") return <ProfileLoading />;
  if (state.status === "error") {
    return (
      <ProfileError
        title="내 정보 수정"
        message={state.message}
        onBack={goBack}
        onRetry={() => setAttempt((count) => count + 1)}
      />
    );
  }
  return <MyInfoForm initial={state.profile} onDone={goBack} />;
}

function MyInfoForm({ initial, onDone }: { initial: Profile; onDone: () => void }) {
  const [submitting, setSubmitting] = useState(false);
  const [toast, showToast] = useToast();

  // 저장하는 사이 뒤로 나갔으면, 저장이 끝났을 때 한 번 더 뒤로 가지 않게 한다
  const isOpen = useRef(false);
  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
    };
  }, []);

  const submit = async (profile: Profile) => {
    setSubmitting(true);
    try {
      await storeMyProfile(initial, profile);
      if (isOpen.current) onDone();
    } catch (error) {
      // 입력한 내용은 그대로 두고 이유만 알려 준다
      showToast(errorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <>
      <EditProfileScreen
        initial={initial}
        submitLabel="저장하기"
        submitting={submitting}
        onBack={onDone}
        onSubmit={submit}
        extra={<NotificationToggle onError={showToast} />}
      />
      <Toast message={toast} />
    </>
  );
}
