/** 주소 검색 결과 한 줄 (회사 주소, 집 주소) */
export interface Address {
  id: string;
  /** 도로명 주소. 예) 서울 강남구 테헤란로 28 */
  road: string;
  /** 법정동. 예) 역삼동 */
  dong: string;
  /** 가까운 역까지 걸어서. 예) 역삼역 도보 9분 */
  walk: string;
}

/** 지하철역 */
export interface Station {
  /** 예) 판교역 */
  name: string;
  /** 서울 밖이면 지역 표시. 예) 경기·인천 */
  region?: string;
}
