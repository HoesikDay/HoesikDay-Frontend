import { stationLabel, type Address, type HomeAddress } from "@/types/location";
import type { HomeLocation, Profile } from "@/types/profile";

/** 집 표시: 주소면 도로명, 역이면 "판교역 근처" */
export function formatHome(home: HomeLocation | null) {
  if (!home) return "아직 안 정했어요";
  return home.type === "address" ? home.address.roadAddress : `${stationLabel(home.station)} 근처`;
}

/** 못 먹는 음식 표시: "해산물, 날것·회, 오이". 없으면 "없어요" */
export function formatDislikes(profile: Pick<Profile, "dislikes" | "customDislike">) {
  const items = [
    ...profile.dislikes.filter((tag) => tag !== "없어요"),
    ...(profile.customDislike.trim() ? [profile.customDislike.trim()] : []),
  ];
  return items.length > 0 ? items.join(", ") : "없어요";
}

/**
 * 회사 표시. office가 null이면 초대한 사람과 같은 회사.
 * 초대한 사람 회사를 쓸 수 없으면(inviterOffice가 null) 아직 안 고른 것
 */
export function formatOffice(office: Address | null, inviterOffice: HomeAddress | null) {
  if (office) return office.roadAddress;
  if (!inviterOffice) return "아직 안 정했어요";
  return `초대한 사람과 같은 회사 (${inviterOffice.dong ?? inviterOffice.roadAddress})`;
}
