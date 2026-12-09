import type { StaticImageData } from "next/image";

import beerIcon from "@/assets/images/icons/beer.png";
import dishIcon from "@/assets/images/icons/dish.png";
import dumplingIcon from "@/assets/images/icons/dumpling.png";
import pastaIcon from "@/assets/images/icons/pasta.png";
import shrimpIcon from "@/assets/images/icons/shrimp.png";
import steakIcon from "@/assets/images/icons/steak.png";
import stewIcon from "@/assets/images/icons/stew.png";
import sushiIcon from "@/assets/images/icons/sushi.png";
import type { PlaceCategory } from "@/components/create-meeting/types";

/**
 * 동네 가게 한 곳 (GET /api/rooms/{roomId}/areas/{stationId}/restaurants 의 restaurants[] 한 줄)
 * - price·tags는 Figma에만 있고 API 응답에는 아직 없다 → 없으면 그 줄을 안 그린다
 */
export interface AreaRestaurant {
  id: string;
  name: string;
  category: PlaceCategory;
  /** 가장 가까운 역 (기준 역과 다를 수 있음) */
  nearestStation: string;
  /** 역에서의 거리 (m) */
  distanceMeters: number;
  /** 1인 금액 (원) */
  price?: number;
  /** 단체석, 룸 같은 짧은 특징 */
  tags?: string[];
}

/** 음식 종류별 아이콘·배경색 (Figma Category 색) */
export const categoryStyle: Record<PlaceCategory, { icon: StaticImageData; bg: string }> = {
  "고기/구이": { icon: steakIcon, bg: "bg-category-meat" },
  한식: { icon: stewIcon, bg: "bg-category-korean" },
  중식: { icon: dumplingIcon, bg: "bg-category-chinese" },
  "일식/이자카야": { icon: sushiIcon, bg: "bg-category-japanese" },
  양식: { icon: pastaIcon, bg: "bg-category-western" },
  "호프/펍": { icon: beerIcon, bg: "bg-category-pub" },
  해산물: { icon: shrimpIcon, bg: "bg-category-seafood" },
  기타: { icon: dishIcon, bg: "bg-gray-100" },
};

/** 350 → "350m", 1200 → "1.2km" */
export function formatDistance(meters: number) {
  return meters < 1000 ? `${meters}m` : `${(meters / 1000).toFixed(1)}km`;
}

// TODO: API 연동 때 이 목업 대신 #35 동네 가게 보기를 부른다 (query·category·page)
const templates: Omit<AreaRestaurant, "id" | "nearestStation">[] = [
  {
    name: "숯불갈비 본가",
    category: "고기/구이",
    distanceMeters: 350,
    price: 45000,
    tags: ["단체석", "룸"],
  },
  {
    name: "이자카야 하루",
    category: "일식/이자카야",
    distanceMeters: 560,
    price: 44000,
    tags: ["룸", "사케"],
  },
  {
    name: "중화요리 홍반점",
    category: "중식",
    distanceMeters: 140,
    price: 31000,
    tags: ["단체석", "원형 테이블"],
  },
  {
    name: "한정식 다담",
    category: "한식",
    distanceMeters: 380,
    price: 39000,
    tags: ["룸", "주차"],
  },
  {
    name: "수제맥주 펍",
    category: "호프/펍",
    distanceMeters: 590,
    price: 28000,
    tags: ["단체석", "2차 추천"],
  },
  {
    name: "비스트로 온",
    category: "양식",
    distanceMeters: 170,
    price: 48000,
    tags: ["와인", "단체석"],
  },
  {
    name: "제철 횟집",
    category: "해산물",
    distanceMeters: 400,
    price: 54000,
    tags: ["룸", "제철"],
  },
  {
    name: "삼겹살 1번지",
    category: "고기/구이",
    distanceMeters: 610,
    price: 31000,
    tags: ["단체석", "가성비"],
  },
  { name: "보쌈 족발", category: "한식", distanceMeters: 160, price: 31000, tags: ["단체석"] },
  {
    name: "오마카세 겐",
    category: "일식/이자카야",
    distanceMeters: 420,
    price: 73000,
    tags: ["룸", "예약 필수"],
  },
];

/** 동네 이름("강남")으로 그 동네 가게 목업 만들기. 가게 이름 앞에 동네 이름을 붙인다 */
export function mockAreaRestaurants(area: string): AreaRestaurant[] {
  return templates.map((template, index) => ({
    ...template,
    id: `area-${area}-${index + 1}`,
    name: `${area} ${template.name}`,
    nearestStation: `${area}역`,
  }));
}
