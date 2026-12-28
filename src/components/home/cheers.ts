/**
 * 당겨서 새로고침할 때 보여주는 "오늘의 건배사".
 * meaning 안의 [ ] 글자는 보라색으로 강조된다 (건배사 첫 글자들).
 */
export interface Cheer {
  call: string;
  meaning: string;
}

export const cheers: Cheer[] = [
  { call: "당나귀!", meaning: "[당]신과 [나]의 [귀]한 만남을 위하여!" },
  { call: "재건축!", meaning: "[재]미있고 [건]강하게 [축]복받으며 살자!" },
  { call: "오징어!", meaning: "[오]래도록 [징]하게 [어]울리자!" },
  { call: "청바지!", meaning: "[청]춘은 [바]로 [지]금부터!" },
  { call: "사이다!", meaning: "[사]랑하자, [이]대로 [다]함께!" },
  { call: "한정선!", meaning: "[한]해동안 [정]말 고생한 [선]후배님들을 위하여!" },
  { call: "라우럴!", meaning: "[라](나)이는 숫자, [우]리의 [럴](열)정은 가득" },
  { call: "고감사!", meaning: "[고]생했습니다, [감]사합니다, [사]랑합니다!" },
  { call: "마무리!", meaning: "[마]음 먹은 것은 [무]엇이든 [이]루어진다!" },
  { call: "중꺾마!", meaning: "[중]요한 것은 [꺾]이지 않는 [마]음" },
  { call: "뚝배기!", meaning: "[뚝]심있고, [배]짱있고, [기]운차게!" },
  { call: "원더풀!", meaning: "[원]하는 것보다 [더] 잘, [풀]리자!" },
  { call: "박보검!", meaning: "[박]수를 [보]냅니다, [겁]나게 고생한 당신께!" },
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
