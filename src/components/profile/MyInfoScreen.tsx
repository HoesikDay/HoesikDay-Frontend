"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useIsClient } from "@/hooks/useIsClient";

import EditProfileScreen from "./EditProfileScreen";
import { emptyProfile, loadProfile, saveProfile } from "./profileStorage";

/**
 * /me — 홈의 내 정보 아이콘으로 들어오는 내 정보 수정.
 * 회식 참여 중이 아니라 회사 줄은 없고, 하단 버튼은 "저장하기"
 */
export default function MyInfoScreen() {
  const isClient = useIsClient();
  if (!isClient) return <main className="min-h-dvh bg-white" />;
  return <MyInfo />;
}

function MyInfo() {
  const router = useRouter();
  // 저장된 내 정보는 브라우저(localStorage)에만 있어서 브라우저에서 그릴 때 읽는다
  const [initial] = useState(() => loadProfile() ?? emptyProfile);

  return (
    <EditProfileScreen
      initial={initial}
      submitLabel="저장하기"
      onBack={() => router.back()}
      onSubmit={(profile) => {
        saveProfile(profile);
        router.back();
      }}
    />
  );
}
