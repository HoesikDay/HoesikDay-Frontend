"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

import { BottomCtaBar, CtaButton } from "@/components/common/BottomCta";
import PageHeader from "@/components/common/PageHeader";
import { RoomLoadError, RoomLoading, RoomNotFound } from "@/components/room/RoomStatus";
import { getInvitePreview } from "@/lib/roomApi";

import InviteHeader from "./InviteHeader";
import { prepareJoinedRoom } from "./inviteRoom";
import InviteTabs from "./InviteTabs";
import { useInviteLoad } from "./useInviteLoad";

/**
 * /invite/[code] — 초대 링크로 들어온 사람이 참여 전에 보는 화면 (Figma 05-01).
 * 회식 이름·종류·초대한 사람·시간·참여 인원을 보여 주고,
 * 아래에 멤버·날짜·장소(·확정) 탭으로 참여할지 정하는 데 필요한 내용을 보여 준다 (InviteTabs).
 * 누가 오는지와 투표 현황은 참여한 사람만 볼 수 있어서 보여 주지 않는다.
 * - 이미 참여한 회식이면 회식방으로 바로
 * - 없는 초대 코드면 "없는 회식"
 */
export default function InviteScreen() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const [state, retry] = useInviteLoad(code, getInvitePreview);

  const preview = state.status === "ready" ? state.data : null;
  const joinedRoomId = preview?.alreadyJoined ? preview.roomId : null;

  useEffect(() => {
    if (!preview || joinedRoomId === null) return;
    const id = prepareJoinedRoom(joinedRoomId, code, preview);
    // replace: 뒤로가기로 초대 화면에 돌아와 다시 회식방으로 튕기지 않게
    router.replace(`/meetings/${id}`);
  }, [router, code, preview, joinedRoomId]);

  if (state.status === "notFound") return <RoomNotFound />;
  if (state.status === "error") return <RoomLoadError message={state.message} onRetry={retry} />;
  // 불러오는 중이거나, 이미 참여해서 회식방으로 가는 중
  if (!preview || joinedRoomId !== null) return <RoomLoading />;

  return (
    <main className="min-h-dvh bg-white pb-[130px]">
      <PageHeader onBack={() => router.push("/")} title={preview.title} />
      <InviteHeader preview={preview} />
      <InviteTabs preview={preview} />
      <BottomCtaBar>
        <CtaButton onClick={() => router.push(`/invite/${code}/join`)}>회식 참여하기</CtaButton>
      </BottomCtaBar>
    </main>
  );
}
