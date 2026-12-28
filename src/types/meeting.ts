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
  /**
   * 이름 아래 보조 문구.
   * 확정 전 "일정 조율 중 · 서울 강남구 출발", 확정 후 "12/18 (금) 19:30 · 석암생소금구이"
   */
  subtitle: string;
}
