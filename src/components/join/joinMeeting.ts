import { findRoom } from "@/components/room/roomStore";
import type { Address } from "@/types/location";
import type { MeetingType } from "@/types/meeting";

/** 참여 정보 입력 화면에 필요한 회식 정보 */
export interface JoinMeeting {
  id: string;
  name: string;
  type: MeetingType;
  /** 초대한 사람(방장) 이름. 예) 박대리 */
  hostName: string;
  /** 회식 회사 주소 = 초대한 사람 회사 */
  office: Address;
}

/** 회식 id로 참여 화면에 필요한 정보만 꺼낸다. 없는 회식이면 null */
export function findJoinMeeting(id: string): JoinMeeting | null {
  const room = findRoom(id);
  if (!room) return null;
  const host = room.members.find((member) => member.id === room.hostId);
  return {
    id: room.id,
    name: room.name,
    type: room.type,
    hostName: host && host.id !== room.myId ? host.name : "",
    office: room.office,
  };
}
