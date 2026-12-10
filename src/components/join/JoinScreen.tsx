"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import EditProfileScreen from "@/components/profile/EditProfileScreen";
import { loadProfile, saveProfile } from "@/components/profile/profileStorage";
import { RoomNotFound } from "@/components/room/RoomStatus";
import { markRoomJoined } from "@/components/room/roomStore";
import { useIsClient } from "@/hooks/useIsClient";
import type { Profile } from "@/types/profile";

import { findJoinMeeting } from "./joinMeeting";
import JoinSteps from "./JoinSteps";
import RejoinScreen from "./RejoinScreen";

/**
 * /meetings/[id]/join — 초대받은 사람의 참여 정보 입력 (Figma 05). 방장은 /meetings/new/host
 * - 이 기기에 저장된 내 정보가 있으면 "지난번 정보로 참여할까요?" (05-10)
 * - ?mode=edit: 내 정보 수정 (05-11)
 *
 * 저장된 내 정보(localStorage)는 브라우저에만 있어서, 브라우저에서 그릴 때까지 빈 화면을 둔다
 */
export default function JoinScreen() {
  const { id } = useParams<{ id: string }>();
  const isClient = useIsClient();
  if (!isClient) return <main className="min-h-dvh bg-white" />;
  // 다른 회식으로 바뀌면 화면 상태를 처음부터
  return <JoinFlow key={id} meetingId={id} />;
}

function JoinFlow({ meetingId }: { meetingId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [meeting] = useState(() => findJoinMeeting(meetingId));
  const [savedProfile] = useState(loadProfile);

  if (!meeting) return <RoomNotFound />;
  const roomHref = `/meetings/${meeting.id}`;

  /** 참여 완료: 내 정보를 이 기기에 저장하고 회식방으로 */
  const join = (profile: Profile) => {
    saveProfile(profile);
    // TODO: 참여 API 연결 (회사 선택도 함께 보낸다)
    markRoomJoined(meeting.id);
    // 참여하면 장소 탭부터 (Figma 05-09)
    // replace: 참여를 마친 뒤 뒤로가기로 입력 화면에 돌아오지 않게
    router.replace(`${roomHref}?tab=place&joined=1`);
  };

  if (savedProfile) {
    if (searchParams.get("mode") === "edit") {
      return (
        <EditProfileScreen
          initial={savedProfile}
          inviter={{ name: meeting.hostName, office: meeting.office }}
          submitLabel="이 정보로 참여하기"
          onBack={() => router.back()}
          // TODO: 회사(office)는 참여 API에 함께 보낸다
          onSubmit={(profile) => join(profile)}
        />
      );
    }
    if (!searchParams.has("step")) {
      return (
        <RejoinScreen
          profile={savedProfile}
          submitLabel="이 정보로 참여하기"
          officeNote={
            <>
              회사는 초대한 사람과 같은 <b className="font-bold">{meeting.office.dong}</b>으로
              참여해요
            </>
          }
          onBack={() => router.push(roomHref)}
          onJoin={() => join(savedProfile)}
          onEdit={() => router.push("?mode=edit")}
        />
      );
    }
  }

  return (
    <JoinSteps
      meeting={meeting}
      role="guest"
      exitHref={roomHref}
      savedProfile={savedProfile}
      // TODO: 회사(draft.office)는 참여 API에 함께 보낸다
      onFinish={(draft) => {
        join({
          name: draft.name,
          home: draft.home,
          dislikes: draft.dislikes,
          customDislike: draft.customDislike,
          drinks: draft.drinks,
        });
        return true;
      }}
    />
  );
}
