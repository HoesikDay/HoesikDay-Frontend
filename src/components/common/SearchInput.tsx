import Image from "next/image";
import type { InputHTMLAttributes } from "react";

import searchIcon from "@/assets/icons/search.svg";

const variantClass = {
  /** 회색 채움 (높이 48px) — 주소·가게 검색 시트 */
  fill: "h-12 rounded-lg bg-gray-100 px-[17px]",
  /** 흰 바탕 + 테두리, 알약 모양 (높이 46px) — 동네 가게 상단 */
  outline: "h-[46px] rounded-pill border border-gray-200 bg-white px-4",
};

/** 둥근 검색창 (왼쪽 돋보기) */
export default function SearchInput({
  variant = "fill",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { variant?: keyof typeof variantClass }) {
  return (
    <label className={`flex shrink-0 items-center ${variantClass[variant]}`}>
      <Image src={searchIcon} alt="" className="shrink-0" />
      <input
        type="search"
        enterKeyHint="search"
        className={`${variant === "fill" ? "ml-3" : "ml-[14px]"} min-w-0 flex-1 bg-transparent text-body text-gray-900 outline-none placeholder:text-gray-400 [&::-webkit-search-cancel-button]:hidden`}
        {...props}
      />
    </label>
  );
}
