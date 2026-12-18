/**
 * 검색창에 친 글자 → 서버에 보낼 검색어.
 * 앞뒤 공백과, 끝에 덜 친 자음·모음을 뺀다. 예) "곱ㅊ" → "곱", "ㄱ" → ""
 * 글자를 치는 중간에 "결과 없음"이 되어 목록이 사라지지 않게 한다
 */
export const toSearchQuery = (input: string) => input.replace(/[ㄱ-ㅎㅏ-ㅣ\s]+$/, "").trimStart();

/**
 * 역 검색에 보낼 검색어. 서버가 초성·덜 친 글자까지 찾아 주므로 자음은 남긴다.
 * 예) "ㄱㄴ" → "ㄱㄴ"(강남), "강ㄴ" → "강ㄴ".
 * 앞뒤 공백과, 끝에 혼자 친 모음(ㅏ 등, 서버가 못 찾는 글자)만 뺀다
 */
export const toStationQuery = (input: string) => input.replace(/[ㅏ-ㅣ\s]+$/, "").trimStart();
