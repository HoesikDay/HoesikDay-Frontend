"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { addressDetail, type Address } from "@/types/location";

import HighlightText from "./HighlightText";

/**
 * 주소 검색 결과 목록 (높이 72px 줄).
 * 도로명(검색어 보라색) + 법정동 배지 · 동 · 건물 이름.
 * hasNext면 목록 끝이 화면에 보일 때 onLoadMore로 다음 페이지를 부른다
 */
export default function AddressResultList({
  results,
  query,
  onSelect,
  selectedKey,
  hasNext = false,
  onLoadMore,
  footer,
}: {
  results: Address[];
  query: string;
  onSelect: (address: Address) => void;
  /** 지금 골라져 있는 주소의 addressKey. 도로명 전체가 보라색 */
  selectedKey?: string;
  hasNext?: boolean;
  onLoadMore?: () => void;
  /** 목록 맨 아래에 붙일 줄 (예: "초대한 사람과 같은 회사예요") */
  footer?: ReactNode;
}) {
  return (
    <ul className="mt-2">
      {results.map((item) => (
        <li key={item.addressKey}>
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="block h-[72px] w-full border-b border-gray-100 px-1.5 pt-3 text-left"
          >
            <span
              className={`block truncate text-body font-bold ${
                item.addressKey === selectedKey ? "text-primary" : "text-gray-900"
              }`}
            >
              <HighlightText text={item.roadAddress} query={query} />
            </span>
            <span className="mt-0.5 flex items-center gap-1.5 text-caption text-gray-500">
              <span className="flex h-[18px] shrink-0 items-center rounded-xs border border-gray-300 px-1 text-[11px] font-bold text-gray-600">
                법정동
              </span>
              <span className="truncate">{addressDetail(item)}</span>
            </span>
          </button>
        </li>
      ))}
      {hasNext && onLoadMore && <LoadMoreTrigger onVisible={onLoadMore} />}
      {footer && <li>{footer}</li>}
    </ul>
  );
}

/** 목록 끝에 두는 보이지 않는 줄. 화면에 들어오면 다음 페이지를 부른다 (무한 스크롤) */
function LoadMoreTrigger({ onVisible }: { onVisible: () => void }) {
  const ref = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) onVisible();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [onVisible]);

  return <li ref={ref} aria-hidden className="h-px" />;
}
