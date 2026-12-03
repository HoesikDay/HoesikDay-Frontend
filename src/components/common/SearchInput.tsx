import Image from "next/image";
import type { InputHTMLAttributes } from "react";

import searchIcon from "@/assets/icons/search.svg";

/** 회색 둥근 검색창 (높이 48px, 왼쪽 돋보기) */
export default function SearchInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex h-12 shrink-0 items-center rounded-lg bg-gray-100 px-[17px]">
      <Image src={searchIcon} alt="" className="shrink-0" />
      <input
        type="search"
        enterKeyHint="search"
        className="ml-3 min-w-0 flex-1 bg-transparent text-body text-gray-900 outline-none placeholder:text-gray-400 [&::-webkit-search-cancel-button]:hidden"
        {...props}
      />
    </label>
  );
}
