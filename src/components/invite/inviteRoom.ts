import type { InvitePreview } from "@/lib/roomApi";
import type { HomeAddress } from "@/types/location";
import type { MeetingType } from "@/types/meeting";

/** 확정된 회식인지. 후보 목록이 비어 있다고 확정된 건 아니다 */
export const isInviteConfirmed = (preview: InvitePreview) =>
  Boolean(preview.confirmedDate && preview.confirmedPlaceName);

export const meetingTypeOf = (preview: InvitePreview): MeetingType =>
  preview.type === "OFFICIAL" ? "official" : "flash";

/**
 * 초대한 사람(방장)의 회사. 참여할 때 이 회식의 회사 기본값이다.
 * 주소 키가 없는 예전 데이터면 null → 회사를 직접 검색해야 한다.
 * 미리보기에는 동 이름이 없어서 대신 "서울 강남구" 같은 지역을 넣는다
 */
export function inviterOfficeOf(preview: InvitePreview): HomeAddress | null {
  if (!preview.hostOfficeAddressKey) return null;
  return {
    roadAddress: preview.hostOfficeRoadAddress,
    addressKey: preview.hostOfficeAddressKey,
    dong: preview.hostOfficeArea,
    buildingName: null,
  };
}
