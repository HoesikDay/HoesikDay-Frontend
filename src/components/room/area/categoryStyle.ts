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
