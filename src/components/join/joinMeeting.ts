import type { HomeAddress } from "@/types/location";
import type { MeetingType } from "@/types/meeting";

/** 참여 정보 입력 화면에 필요한 회식 정보 */
export interface JoinMeeting {
  /** 입력 중인 값을 저장할 때 쓰는 구분 값 (초대 코드, 회식 만들기면 "new") */
  id: string;
  name: string;
  type: MeetingType;
  /** 초대한 사람(방장) 이름. 예) 박대리 */
  hostName: string;
  /**
   * 회식 회사 = 초대한 사람 회사 (참여할 때 기본값).
   * 주소 키가 없는 예전 데이터면 null → 회사를 직접 검색해야 한다
   */
  office: HomeAddress | null;
}
