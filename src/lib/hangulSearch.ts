/**
 * 역 이름 검색 결과에서 검색어에 맞는 부분 찾기 (보라색 강조용).
 * 서버 역 검색(백엔드 HangulSearchPattern)과 같은 규칙으로 정규식을 만든다.
 * - 초성: "ㄱㄴ" → 강남, 광나루. 초성 한 글자("ㄱ")는 그 초성으로 시작하는 이름만
 * - 덜 친 마지막 글자 (받침 없음): "가" → 가·각·간…·갛 (강남). 이중 모음이 될 수 있으면 함께 ("고" → 과·괴)
 * - 덜 친 마지막 글자 (받침 있음): 받침이 다음 글자 초성일 수 있다. "간" → 간… 또는 가 + ㄴ으로 시작 (가능)
 * - 그 밖의 글자는 그대로 (정규식 기호는 글자 그대로 찾게 이스케이프)
 */

const SYLLABLE_FIRST = 0xac00; // 가
const SYLLABLE_LAST = 0xd7a3; // 힣
const FINALS = 28;
const PER_INITIAL = 21 * FINALS;

/** 호환 자모(ㄱ, ㄲ …) → 초성 번호는 이 문자열의 위치 */
const INITIAL_JAMO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";

/** 겹자음 낱자 → 초성 두 개 (ㄳ → ㄱ, ㅅ) */
const COMPOUND_JAMO: Record<string, string> = {
  ㄳ: "ㄱㅅ",
  ㄵ: "ㄴㅈ",
  ㄶ: "ㄴㅎ",
  ㄺ: "ㄹㄱ",
  ㄻ: "ㄹㅁ",
  ㄼ: "ㄹㅂ",
  ㄽ: "ㄹㅅ",
  ㄾ: "ㄹㅌ",
  ㄿ: "ㄹㅍ",
  ㅀ: "ㄹㅎ",
  ㅄ: "ㅂㅅ",
};

/** 받침 번호 → 다음 글자 초성이 될 때의 초성 번호 (-1: 될 수 없음 = 겹받침·없음) */
const FINAL_TO_INITIAL = [
  -1, 0, 1, -1, 2, -1, -1, 3, 5, -1, -1, -1, -1, -1, -1, -1, 6, 7, -1, 9, 10, 11, 12, 14, 15, 16,
  17, 18,
];

/** 겹받침 번호 → [앞 받침 번호, 뒤 초성 번호] (닭의 ㄺ → 달의 ㄹ + 초성 ㄱ) */
const COMPOUND_FINAL: Record<number, [number, number]> = {
  3: [1, 9],
  5: [4, 12],
  6: [4, 18],
  9: [8, 0],
  10: [8, 6],
  11: [8, 7],
  12: [8, 9],
  13: [8, 16],
  14: [8, 17],
  15: [8, 18],
  18: [17, 9],
};

/** 받침 번호 → 한 자모를 더 치면 될 수 있는 겹받침 번호들 (달의 ㄹ → 닭·닮…) */
const FINAL_EXTENSIONS: Record<number, number[]> = {
  1: [3],
  4: [5, 6],
  8: [9, 10, 11, 12, 13, 14, 15],
  17: [18],
};

/** 중성 번호 → 한 자모를 더 치면 될 수 있는 이중 모음 번호들 (ㅗ → ㅘ·ㅙ·ㅚ) */
const MEDIAL_EXTENSIONS: Record<number, number[]> = {
  8: [9, 10, 11],
  13: [14, 15, 16],
  18: [19],
};

const syllable = (initial: number, medial: number, final: number) =>
  String.fromCharCode(SYLLABLE_FIRST + initial * PER_INITIAL + medial * FINALS + final);

/** 초성이 같은 모든 글자 ([가-깋]) */
const initialRange = (initial: number) =>
  `[${syllable(initial, 0, 0)}-${String.fromCharCode(SYLLABLE_FIRST + (initial + 1) * PER_INITIAL - 1)}]`;

/** 초성·중성이 같은 모든 글자 ([가-갛]) */
const anyFinal = (initial: number, medial: number) =>
  `[${syllable(initial, medial, 0)}-${syllable(initial, medial, FINALS - 1)}]`;

const group = (alternatives: string[]) =>
  alternatives.length === 1 ? alternatives[0] : `(?:${alternatives.join("|")})`;

/** 마지막 완성 글자: 아직 덜 친 글자일 수 있다 */
function lastSyllable(char: string) {
  const index = char.charCodeAt(0) - SYLLABLE_FIRST;
  const initial = Math.floor(index / PER_INITIAL);
  const medial = Math.floor((index % PER_INITIAL) / FINALS);
  const final = index % FINALS;

  if (final === 0) {
    return group([
      anyFinal(initial, medial),
      ...(MEDIAL_EXTENSIONS[medial] ?? []).map((extended) => anyFinal(initial, extended)),
    ]);
  }

  const sameStart = [
    char,
    ...(FINAL_EXTENSIONS[final] ?? []).map((ext) => syllable(initial, medial, ext)),
  ];
  const alternatives = [sameStart.length === 1 ? char : `[${sameStart.join("")}]`];
  const split = COMPOUND_FINAL[final];
  if (split) {
    // 닭 → 달 + ㄱ으로 시작하는 글자
    alternatives.push(syllable(initial, medial, split[0]) + initialRange(split[1]));
  } else if (FINAL_TO_INITIAL[final] >= 0) {
    // 간 → 가 + ㄴ으로 시작하는 글자
    alternatives.push(syllable(initial, medial, 0) + initialRange(FINAL_TO_INITIAL[final]));
  }
  return group(alternatives);
}

function unit(char: string, last: boolean) {
  const initial = INITIAL_JAMO.indexOf(char);
  if (initial >= 0) return initialRange(initial);
  const pair = COMPOUND_JAMO[char];
  if (pair)
    return (
      initialRange(INITIAL_JAMO.indexOf(pair[0])) + initialRange(INITIAL_JAMO.indexOf(pair[1]))
    );
  const code = char.codePointAt(0)!;
  if (last && code >= SYLLABLE_FIRST && code <= SYLLABLE_LAST) return lastSyllable(char);
  // 정규식 기호는 글자 그대로 찾게 이스케이프한다 (u 플래그는 그 밖의 글자 앞에 \를 붙이면 오류라 기호만)
  return /[.*+?^${}()|[\]\\/]/.test(char) ? `\\${char}` : char;
}

function toPattern(keyword: string) {
  const chars = Array.from(keyword);
  const body = chars.map((char, i) => unit(char, i === chars.length - 1)).join("");
  // 초성 한 글자는 너무 많이 맞으므로 그 초성으로 시작하는 이름만
  const singleInitial = chars.length === 1 && INITIAL_JAMO.includes(chars[0]);
  return new RegExp(singleInitial ? `^${body}` : body, "iu");
}

/**
 * text에서 검색어에 맞는 부분 [시작, 끝]. 없으면 null.
 * 서버처럼 공백은 지우고, "강남역"처럼 끝에 "역"을 붙여 쳤는데 그대로는 안 맞으면 "역"을 떼고 다시 찾는다
 */
export function findHangulMatch(text: string, query: string): [number, number] | null {
  const keyword = query.replace(/\s+/g, "");
  if (!keyword) return null;
  const candidates = [keyword];
  if (keyword.length > 2 && keyword.endsWith("역")) candidates.push(keyword.slice(0, -1));
  for (const candidate of candidates) {
    const match = toPattern(candidate).exec(text);
    if (match) return [match.index, match.index + match[0].length];
  }
  return null;
}
