/** 회식 종류: 공식 회식 / 번개 */
export type MeetingType = "official" | "flash";

/** 회식 진행 상태: 진행 중(일정·장소 조율) / 확정 / 완료 */
export type MeetingStatus = "ongoing" | "confirmed" | "done";

/** 이 회식에서 내 역할: 방장 / 참석자 */
export type MeetingRole = "host" | "guest";

/** 홈 화면 "내 회식" 필터 탭: 전체 / 내가 만든 / 초대받은 */
export type MeetingFilter = "all" | "created" | "invited";

/** 홈 화면 회식 목록에 보여줄 정보 */
export interface MeetingSummary {
  id: string;
  name: string;
  type: MeetingType;
  status: MeetingStatus;
  role: MeetingRole;
  /** 화면에 그대로 보여줄 날짜 문구. 진행 중(아직 날짜 미정)이면 null */
  dateLabel: string | null;
  place: string;
}
