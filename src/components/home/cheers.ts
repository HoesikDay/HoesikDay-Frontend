/**
 * 당겨서 새로고침할 때 보여주는 "오늘의 건배사".
 * meaning 안의 [ ] 글자는 보라색으로 강조된다 (건배사 첫 글자들).
 */
export interface Cheer {
  call: string;
  meaning: string;
}

export const cheers: Cheer[] = [
  { call: "위하여!", meaning: "[위]기는 [하]나로, [여]러분과!" },
  { call: "당나귀!", meaning: "[당]신과 [나]의 [귀]한 만남을 위하여!" },
  { call: "나가자!", meaning: "[나]라를 위해, [가]정을 위해, [자]신을 위해!" },
  { call: "재건축!", meaning: "[재]미있고 [건]강하게 [축]복받으며 살자!" },
  { call: "오징어!", meaning: "[오]래도록 [징]하게 [어]울리자!" },
  { call: "청바지!", meaning: "[청]춘은 [바]로 [지]금부터!" },
  { call: "사이다!", meaning: "[사]랑하자, [이]대로, [다]함께!" },
];

/** 지금과 다른 건배사를 무작위로 하나 고른다 */
export function pickNextCheer(current: Cheer): Cheer {
  const others = cheers.filter((cheer) => cheer !== current);
  return others[Math.floor(Math.random() * others.length)];
}

/** "[위]기는" → [{ text: "위", highlight: true }, { text: "기는", highlight: false }] */
export function splitHighlights(meaning: string) {
  return meaning
    .split(/(\[[^\]]+\])/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("[")
        ? { text: part.slice(1, -1), highlight: true }
        : { text: part, highlight: false },
    );
}
