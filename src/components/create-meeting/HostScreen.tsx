"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import Toast, { useToast } from "@/components/common/Toast";
import JoinSteps from "@/components/join/JoinSteps";
import RejoinScreen from "@/components/join/RejoinScreen";
import EditProfileScreen from "@/components/profile/EditProfileScreen";
import { fetchMyProfile, storeMyProfile } from "@/components/profile/myProfile";
import { ProfileError, ProfileLoading } from "@/components/profile/ProfileStatus";
import { saveCreatedRoom } from "@/components/room/roomStore";
import { errorMessage } from "@/lib/api";
import type { Profile } from "@/types/profile";

import { createMeeting } from "./createMeeting";
import { finishDraft, loadReadyDraft } from "./draftStorage";
import type { ReadyDraft } from "./roomRequest";

/** 회식 만들기의 마지막 단계 (시간). 첫 화면에서 뒤로 가면 여기로 */
const LAST_CREATE_STEP = "/meetings/new?step=5";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  /** saved: 저장돼 있던 내 정보. 처음 쓰는 방장이면 null */
  | { status: "ready"; draft: ReadyDraft; saved: Profile | null };

/**
 * /meetings/new/host — 방장 정보 입력 (Figma 04).
 * 회식은 아직 만들지 않았고, 입력한 회식은 sessionStorage에 있다.
 * 여기서 "회식방 열기"를 눌러야 회식이 만들어진다.
 * - 저장된 내 정보가 있으면 "지난번 정보로 참여할까요?", ?mode=edit이면 내 정보 수정
 * - 없으면 이름 → 집 → 취향 입력 (?step=0~2)
 */
export default function HostScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [state, setState] = useState<LoadState>({ status: "loading" });
  // "다시 시도"를 누르면 1 늘려서 아래 effect를 다시 돌린다
  const [attempt, setAttempt] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [toast, showToast] = useToast();
  // 내 정보는 저장됐는데 회식 만들기에서 실패하면, 다시 누를 때 이 값과 비교해 바뀐 항목만 보낸다
  const stored = useRef<Profile | null>(null);

  useEffect(() => {
    const draft = loadReadyDraft();
    if (!draft) {
      // 회식 정보 없이 주소로 바로 들어왔다
      router.replace("/meetings/new");
      return;
    }
    let ignore = false;
    fetchMyProfile().then(
      (saved) => !ignore && setState({ status: "ready", draft, saved }),
      (error) => !ignore && setState({ status: "error", message: errorMessage(error) }),
    );
    return () => {
      ignore = true;
      stored.current = null;
      // Next.js는 떠난 화면을 숨겨 뒀다 다시 보여준다. 다시 들어오면 새로 불러오도록 비워 둔다
      setState({ status: "loading" });
    };
  }, [router, attempt]);

  const goBackToCreate = () => router.push(LAST_CREATE_STEP);

  if (state.status === "loading") {
    return <ProfileLoading title="회식 만들기" onBack={goBackToCreate} />;
  }
  if (state.status === "error") {
    return (
      <ProfileError
        title="회식 만들기"
        message={state.message}
        onBack={goBackToCreate}
        onRetry={() => setAttempt((count) => count + 1)}
      />
    );
  }

  const { draft, saved } = state;

  /**
   * 회식방 열기: 내 정보 저장 → 회식 만들기 → 날짜·장소 후보 올리기. 회식이 만들어지면 true.
   * 후보를 못 올린 것만으로는 멈추지 않고, 회식방으로 가서 알려 준다
   */
  const openRoom = async (profile: Profile) => {
    if (submitting) return false;
    setSubmitting(true);
    try {
      await storeMyProfile(stored.current ?? saved, profile);
      stored.current = profile;
      const { roomId, code, created, allUploaded } = await createMeeting(draft);
      // 회식방 화면은 아직 서버와 연결하지 않아서, 열 수 있게 이 탭에도 저장한다
      saveCreatedRoom(roomId, code, created);
      finishDraft();
      // 방장은 초대 링크부터 보내도록 멤버 탭.
      // replace: 다 만든 뒤 뒤로가기를 해도 이 화면으로 돌아오지 않게
      router.replace(`/meetings/${roomId}?tab=member${allUploaded ? "" : "&notice=partial"}`);
      return true;
    } catch (error) {
      // 입력한 내용은 그대로 두고 이유만 알려 준다
      showToast(errorMessage(error));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  if (saved && searchParams.get("mode") === "edit") {
    return (
      <>
        <EditProfileScreen
          initial={saved}
          submitLabel="이 정보로 회식방 열기"
          submitting={submitting}
          onBack={() => router.back()}
          onSubmit={openRoom}
        />
        <Toast message={toast} />
      </>
    );
  }

  // ?step이 있으면 처음 쓰는 방장이 입력하던 중이라 그대로 이어서 보여준다
  if (saved && !searchParams.has("step")) {
    return (
      <>
        <RejoinScreen
          profile={saved}
          submitLabel="이 정보로 회식방 열기"
          submitting={submitting}
          officeNote={
            <>
              회사는 회식 만들 때 고른 <b className="font-bold">{draft.address.dong}</b>으로
              참여해요
            </>
          }
          onBack={goBackToCreate}
          onJoin={() => openRoom(saved)}
          onEdit={() => router.push("?mode=edit")}
        />
        <Toast message={toast} />
      </>
    );
  }

  return (
    <>
      <JoinSteps
        meeting={{
          id: "new",
          name: draft.name,
          type: draft.type,
          hostName: "",
          office: draft.address,
        }}
        role="host"
        savedProfile={saved}
        exitHref={LAST_CREATE_STEP}
        submitting={submitting}
        onFinish={openRoom}
      />
      <Toast message={toast} />
    </>
  );
}
