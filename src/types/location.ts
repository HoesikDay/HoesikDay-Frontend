/**
 * 주소 검색 결과 한 줄 (회사 주소, 집 주소). GET /api/addresses 응답과 같은 이름을 쓴다.
 * 저장할 때는 roadAddress와 addressKey를 꼭 함께 보낸다 (서버가 addressKey로 좌표를 찾는다)
 */
export interface Address {
  /** 도로명 주소. 예) 서울특별시 강남구 테헤란로 152 */
  roadAddress: string;
  /** 주소 고유 키. 예) 1168010100-116803122010-0-152-0 */
  addressKey: string;
  /** 법정동. 예) 역삼동 */
  dong: string;
  /** 건물 이름. 없으면 null. 예) 강남파이낸스센터 */
  buildingName: string | null;
}

/**
 * 집 주소. 검색해서 고른 주소(Address)도 넣을 수 있고,
 * 서버에 저장된 내 정보에서 온 주소는 동·건물 이름이 없어서 null이다
 */
export type HomeAddress = Omit<Address, "dong"> & { dong: string | null };

/** 도로명만. 예) 서울특별시 강남구 테헤란로 152 → 테헤란로. 근처 주소를 다시 검색할 때 쓴다 */
export const roadName = (address: Pick<Address, "roadAddress">) =>
  address.roadAddress.split(" ").at(-2) ?? address.roadAddress;

export type Region = "SEOUL" | "GYEONGGI" | "INCHEON";

/** 지하철역. GET /api/stations 응답과 같은 이름을 쓴다 */
export interface Station {
  stationId: number;
  /** "역"이 붙지 않은 이름. 예) 강남. 화면에는 stationLabel()로 "강남역" */
  name: string;
  region: Region;
  /** 예) 서울, 경기, 인천 */
  regionLabel: string;
  /** 예) ["2호선", "신분당선"] */
  lines: string[];
}

/** 화면에 보여 줄 역 이름. 예) 강남 → 강남역 */
export const stationLabel = (station: Pick<Station, "name">) => `${station.name}역`;

/**
 * 주소 아래 작은 줄. 가까운 역을 알면 "정자동 · 정자역", 아니면 건물 이름 "역삼동 · 강남파이낸스센터".
 * 모르는 값은 뺀다
 */
export function addressDetail(
  address: Pick<HomeAddress, "dong" | "buildingName">,
  nearestStation?: Station | null,
) {
  const extra = nearestStation ? stationLabel(nearestStation) : address.buildingName;
  return [address.dong, extra].filter(Boolean).join(" · ");
}

/** 역 아래 작은 줄. 예) 서울 · 2호선, 신분당선 */
export const stationDetail = (station: Station) =>
  [station.regionLabel, station.lines.join(", ")].filter(Boolean).join(" · ");
