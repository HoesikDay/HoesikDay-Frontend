import { mockAddresses } from "@/lib/mockLocations";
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

// TODO: 회식 조회 API가 생기면 이 목업 대신 API로 불러온다
const mockJoinMeetings: JoinMeeting[] = [
  {
    id: "1",
    name: "12월 팀 송년회",
    type: "official",
    hostName: "나방장",
    office: mockAddresses[0],
  },
  {
    id: "2",
    name: "오늘 성수 번개 🍺",
    type: "flash",
    hostName: "박대리",
    office: mockAddresses[0],
  },
];

/** 방금 만든 회식을 API 대신 잠깐 보관하는 곳 (탭을 닫으면 사라짐) */
const CREATED_KEY = "hoesikday:created-meetings:v1";

function loadCreatedMeetings(): JoinMeeting[] {
  try {
    const raw = window.sessionStorage.getItem(CREATED_KEY);
    return raw ? (JSON.parse(raw) as JoinMeeting[]) : [];
  } catch {
    return [];
  }
}

/** 회식 만들기를 마치면 저장하고, 만든 회식 id를 돌려준다 */
export function saveCreatedMeeting(meeting: Omit<JoinMeeting, "id" | "hostName">) {
  const id = `local-${Date.now()}`;
  try {
    const next = [...loadCreatedMeetings(), { ...meeting, id, hostName: "" }];
    window.sessionStorage.setItem(CREATED_KEY, JSON.stringify(next));
  } catch {
    // 저장 못 하면 참여 화면에서 기본 목업 회식을 보여준다
  }
  return id;
}

/** 회식 id로 정보 찾기. 없는 id면 확인용 기본 회식(오늘 성수 번개) */
export function findJoinMeeting(id: string): JoinMeeting {
  return (
    loadCreatedMeetings().find((meeting) => meeting.id === id) ??
    mockJoinMeetings.find((meeting) => meeting.id === id) ??
    mockJoinMeetings[1]
  );
}
