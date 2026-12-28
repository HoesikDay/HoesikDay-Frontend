"use client";

import { useEffect, useRef } from "react";

/** 목록(ul) 끝에 두는 보이지 않는 줄. 화면에 들어오면 다음 페이지를 부른다 (무한 스크롤) */
export default function LoadMoreTrigger({ onVisible }: { onVisible: () => void }) {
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
