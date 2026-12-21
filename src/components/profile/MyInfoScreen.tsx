"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import Toast, { useToast } from "@/components/common/Toast";
import { useLoad } from "@/hooks/useLoad";
import { errorMessage } from "@/lib/api";
import type { Profile } from "@/types/profile";

import EditProfileScreen from "./EditProfileScreen";
import { fetchMyProfile, storeMyProfile } from "./myProfile";
import NotificationToggle from "./NotificationToggle";
import { emptyProfile } from "./profileStorage";
import { ProfileError, ProfileLoading } from "./ProfileStatus";

/**
 * /me — 홈의 내 정보 아이콘으로 들어오는 내 정보 수정.
 * 회식 참여 중이 아니라 회사 줄은 없고, 하단 버튼은 "저장하기"
 */
export default function MyInfoScreen() {
  const router = useRouter();
  const [state, retry] = useLoad(fetchMyProfile);

  const goBack = () => router.back();

  if (state.status === "loading") return <ProfileLoading />;
  if (state.status === "error") {
    return (
      <ProfileError title="내 정보 수정" message={state.message} onBack={goBack} onRetry={retry} />
    );
  }
  // 처음 쓰는 사람이면 저장된 내 정보가 없다 (null)
  return <MyInfoForm initial={state.data ?? emptyProfile} onDone={goBack} />;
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
