import { api } from "./api";

export interface Holiday {
  /** "2026-12-25" */
  date: string;
  /** 예) 기독탄신일. 같은 날 겹치면 쉼표로 이어져 온다 */
  name: string;
}

/** 기간 안의 공휴일 (양 끝 포함, 366일 이하, 토큰 없이 부를 수 있다). 대체·임시공휴일도 들어 있다 */
export function getHolidays(from: string, to: string) {
  const params = new URLSearchParams({ from, to });
  return api<Holiday[]>(`/api/holidays?${params}`);
}
