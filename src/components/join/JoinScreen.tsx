"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import Toast, { useToast } from "@/components/common/Toast";
import {
  inviterOfficeOf,
  meetingTypeOf,
  prepareJoinedRoom,
  roomFromInvite,
} from "@/components/invite/inviteRoom";
import { useInviteLoad } from "@/components/invite/useInviteLoad";
import EditProfileScreen from "@/components/profile/EditProfileScreen";
import { fetchMyProfile, storeMyProfile } from "@/components/profile/myProfile";
import { RoomLoadError, RoomLoading, RoomNotFound } from "@/components/room/RoomStatus";
import { saveJoinedRoom } from "@/components/room/roomStore";
import { errorMessage, isAlreadyJoined } from "@/lib/api";
import { getInvitePreview, joinRoomByInvite, type InvitePreview } from "@/lib/roomApi";
import type { Address } from "@/types/location";
import type { Profile } from "@/types/profile";

import type { JoinMeeting } from "./joinMeeting";
import JoinSteps from "./JoinSteps";
import RejoinScreen from "./RejoinScreen";

/** 초대 미리보기와 저장된 내 정보를 같이 불러온다 (내 정보가 없으면 saved는 null) */
async function loadJoin(code: string) {
  const [preview, saved] = await Promise.all([getInvitePreview(code), fetchMyProfile()]);
  return { preview, saved };
}

/**
 * /invite/[code]/join — 초대받은 사람의 참여 정보 입력 (Figma 05). 방장은 /meetings/new/host
 * - 저장된 내 정보가 있으면 "지난번 정보로 참여할까요?" (05-10), ?mode=edit이면 내 정보 수정 (05-11)
 * - 없으면 이름 → 회사 → 집 → 취향 입력 (?step=0~3)
 * - 이미 참여한 회식이면 회식방으로, 없는 초대 코드면 "없는 회식"
 */
export default function JoinScreen() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const [state, retry] = useInviteLoad(code, loadJoin);

  const data = state.status === "ready" ? state.data : null;
  const joinedRoomId = data?.preview.alreadyJoined ? data.preview.roomId : null;

  useEffect(() => {
    if (!data || joinedRoomId === null) return;
    const id = prepareJoinedRoom(joinedRoomId, code, data.preview);
    // replace: 뒤로가기로 이 화면에 돌아와 다시 회식방으로 튕기지 않게
    router.replace(`/meetings/${id}`);
  }, [router, code, data, joinedRoomId]);

  if (state.status === "notFound") return <RoomNotFound />;
  if (state.status === "error") return <RoomLoadError message={state.message} onRetry={retry} />;
  // 불러오는 중이거나, 이미 참여해서 회식방으로 가는 중
  if (!data || joinedRoomId !== null) return <RoomLoading />;

  // 다른 초대 코드로 바뀌면 화면 상태를 처음부터
  return <JoinFlow key={code} code={code} preview={data.preview} saved={data.saved} />;
}

function JoinFlow({
  code,
  preview,
  saved,
}: {
  code: string;
  preview: InvitePreview;
  saved: Profile | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [submitting, setSubmitting] = useState(false);
  const [toast, showToast] = useToast();
  // 내 정보는 저장됐는데 참여에서 실패하면, 다시 누를 때 이 값과 비교해 바뀐 항목만 보낸다
  const stored = useRef<Profile | null>(null);

  const meeting: JoinMeeting = {
    id: code,
    name: preview.title,
    type: meetingTypeOf(preview),
    hostName: preview.hostName,
    office: inviterOfficeOf(preview),
  };
  const inviter = { name: meeting.hostName, office: meeting.office };
  const previewHref = `/invite/${code}`;

  /**
   * 참여하기: 내 정보 저장(처음이면 사용자 만들기) → 이 회식에 참여. 잘 끝나면 true.
   * office가 null이면 초대한 사람과 같은 회사로 참여한다.
   * 실패하면 화면에 머물고 입력값은 그대로 둔 채 이유만 알려 준다
   */
  const join = async (profile: Profile, office: Address | null) => {
    if (submitting) return false;
    const target = office ?? meeting.office;
    if (!target) {
      showToast("참여할 회사를 골라 주세요");
      return false;
    }
    setSubmitting(true);
    try {
      await storeMyProfile(stored.current ?? saved, profile);
      stored.current = profile;
      const { roomId } = await joinRoomByInvite(code, {
        officeRoadAddress: target.roadAddress,
        officeAddressKey: target.addressKey,
        drinks: profile.drinks,
      });
      // 회식방 화면은 아직 서버와 연결하지 않아서, 열 수 있게 이 탭에도 저장한다 (임시)
      saveJoinedRoom(roomFromInvite(String(roomId), code, preview, profile));
      // 참여하면 장소 탭부터 (Figma 05-09).
      // replace: 참여를 마친 뒤 뒤로가기로 입력 화면에 돌아오지 않게
      router.replace(`/meetings/${roomId}?tab=place&joined=1`);
      return true;
    } catch (error) {
      if (isAlreadyJoined(error)) {
        // 다른 탭·기기에서 이미 참여했다. 토큰이 생겼으니 미리보기를 다시 불러 회식 번호를 알아낸다
        const latest = await getInvitePreview(code).catch(() => null);
        if (latest?.roomId != null) {
          router.replace(`/meetings/${prepareJoinedRoom(latest.roomId, code, latest)}`);
          return true;
        }
      }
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
          inviter={inviter}
          submitLabel="이 정보로 참여하기"
          submitting={submitting}
          onBack={() => router.back()}
          onSubmit={join}
        />
        <Toast message={toast} />
      </>
    );
  }

  // ?step이 있으면 처음부터 입력하던 중이라 그대로 이어서 보여준다
  if (saved && !searchParams.has("step")) {
    const editHref = "?mode=edit";
    return (
      <>
        <RejoinScreen
          profile={saved}
          submitLabel="이 정보로 참여하기"
          submitting={submitting}
          officeNote={
            meeting.office ? (
              <>
                회사는 초대한 사람과 같은 회사로 참여해요 (
                <b className="font-bold">{preview.hostOfficeArea}</b>)
              </>
            ) : (
              "초대한 사람 회사 주소를 찾을 수 없어요. 정보 수정하기에서 회사를 골라 주세요"
            )
          }
          onBack={() => router.push(previewHref)}
          // 초대한 사람 회사를 쓸 수 없으면 회사를 고르러 내 정보 수정으로
          onJoin={() => (meeting.office ? join(saved, null) : router.push(editHref))}
          onEdit={() => router.push(editHref)}
        />
        <Toast message={toast} />
      </>
    );
  }

  return (
    <>
      <JoinSteps
        meeting={meeting}
        role="guest"
        exitHref={previewHref}
        savedProfile={saved}
        submitting={submitting}
        onFinish={({ office, ...profile }) => join(profile, office)}
      />
      <Toast message={toast} />
    </>
  );
}
