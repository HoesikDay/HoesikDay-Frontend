"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

import { BottomCtaBar, CtaButton } from "@/components/common/BottomCta";
import PageHeader from "@/components/common/PageHeader";
import LockedPreview from "@/components/room/LockedPreview";
import { RoomLoadError, RoomLoading, RoomNotFound } from "@/components/room/RoomStatus";
import { getInvitePreview } from "@/lib/roomApi";

import InviteHeader from "./InviteHeader";
import { meetingTypeOf, prepareJoinedRoom } from "./inviteRoom";
import { useInviteLoad } from "./useInviteLoad";

/**
 * /invite/[code] — 초대 링크로 들어온 사람이 참여 전에 보는 화면 (Figma 05-01).
 * 회식 이름·종류·초대한 사람·시간·참여 인원·확정된 날짜와 장소까지만 보여 주고,
 * 멤버와 투표는 "참여하면 볼 수 있어요"로 가린다.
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
      <LockedPreview type={meetingTypeOf(preview)} />
      <BottomCtaBar>
        <CtaButton onClick={() => router.push(`/invite/${code}/join`)}>회식 참여하기</CtaButton>
      </BottomCtaBar>
    </main>
  );
}
