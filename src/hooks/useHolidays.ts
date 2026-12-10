import { useEffect, useState } from "react";

import { getHolidays } from "@/lib/holidayApi";

/**
 * 기간 안의 공휴일. 날짜("2026-12-25") → 이름(기독탄신일).
 * 불러오는 중이거나 못 불러오면 비어 있다. 공휴일 표시만 빠지고 날짜는 그대로 고를 수 있다
 */
export function useHolidays(from: string, to: string) {
  const [holidays, setHolidays] = useState<ReadonlyMap<string, string>>(new Map());

  useEffect(() => {
    let ignore = false;
    getHolidays(from, to).then(
      (list) => !ignore && setHolidays(new Map(list.map(({ date, name }) => [date, name]))),
      () => {},
    );
    return () => {
      ignore = true;
    };
  }, [from, to]);

  return holidays;
}
