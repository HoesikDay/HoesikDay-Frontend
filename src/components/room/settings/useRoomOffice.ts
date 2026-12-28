import { useEffect, useState } from "react";

import { getInvitePreview } from "@/lib/roomApi";
import { addressDetail } from "@/types/location";

import type { Room } from "../types";

/** 회식 회사 (설정 화면에 보여 줄 값) */
export interface RoomOffice {
  roadAddress: string;
  /** 예전 데이터면 null */
  addressKey: string | null;
  /** 주소 아래 작은 줄 */
  detail: string;
}

/**
 * 회식 회사 불러오기. 회식 상세에는 "내" 출발 회사만 있고 회식 회사가 없어서,
 * 초대 미리보기(GET /api/rooms/invite/{code})의 방장 회사(= 회식 회사)를 쓴다.
 * 못 받으면 내 출발 회사를 보여 준다 (보통 같다). 받기 전에는 null
 */
export function useRoomOffice(room: Room) {
  const [office, setOffice] = useState<RoomOffice | null>(null);
  useEffect(() => {
    let ignore = false;
    getInvitePreview(room.code).then(
      (preview) =>
        !ignore &&
        setOffice({
          roadAddress: preview.hostOfficeRoadAddress,
          addressKey: preview.hostOfficeAddressKey,
          detail: preview.hostOfficeArea,
        }),
      () =>
        !ignore &&
        setOffice({
          roadAddress: room.office.roadAddress,
          addressKey: room.office.addressKey || null,
          detail: addressDetail(room.office),
        }),
    );
    return () => {
      ignore = true;
    };
    // 처음 한 번만 받는다. 바꾸면 고른 주소로 바로 바꿔 넣는다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.code]);
  return [office, setOffice] as const;
}
