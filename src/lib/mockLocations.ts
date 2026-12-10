import type { Address } from "@/types/location";

/**
 * 아직 API로 바꾸지 않은 화면(회식방 목업)에서 쓰는 회사 주소.
 * TODO: 회식 상세 API를 연동하면 지운다
 */
export const mockOfficeAddress: Address = {
  roadAddress: "서울특별시 강남구 테헤란로 152",
  addressKey: "1168010100-116803122010-0-152-0",
  dong: "역삼동",
  buildingName: "강남파이낸스센터",
};

/** 검색어가 들어 있는 항목만 (공백 무시). 가게 검색 목업에서 쓴다 */
export function matches(text: string, query: string) {
  const keyword = query.replace(/\s/g, "");
  return keyword.length > 0 && text.replace(/\s/g, "").includes(keyword);
}
