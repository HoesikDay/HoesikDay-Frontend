"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

/** 주소의 ?step= 값을 0 ~ lastStep 숫자로. 없거나 이상하면 null */
function parseStep(value: string | null, lastStep: number) {
  if (value === null || !/^\d$/.test(value)) return null;
  return Math.min(Number(value), lastStep);
}

/**
 * 한 페이지 안의 여러 단계를 주소의 ?step= 값으로 관리한다.
 * - 다음 단계로 갈 때 브라우저 기록이 쌓여서, 폰 뒤로가기 제스처도 한 단계씩 돌아간다
 * - allowedStep보다 먼 단계로 들어오면 갈 수 있는 단계로 돌려보낸다 (앞 단계를 안 채운 경우)
 * - ?step 말고 다른 주소 값(?role= 등)은 그대로 둔다
 */
export function useUrlStep({
  lastStep,
  allowedStep,
  exitHref,
}: {
  lastStep: number;
  /** 앞 단계를 다 채워야 들어갈 수 있는 가장 먼 단계 */
  allowedStep: number;
  /** 첫 단계에서 뒤로 가면 갈 곳 */
  exitHref: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  /** 주소에 적힌 단계. ?step이 없으면(새로 들어옴) null */
  const stepParam = parseStep(searchParams.get("step"), lastStep);
  /** 실제로 보여주는 단계 */
  const step = Math.min(stepParam ?? 0, allowedStep);

  // 이 화면에서 앞으로 몇 번 넘어왔는지. 뒤로 돌아갈 기록이 있는지 판단할 때 쓴다
  const forwardCount = useRef(0);

  const hrefFor = (next: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("step", String(next));
    return `?${params.toString()}`;
  };

  // 주소를 실제 보여주는 단계에 맞춘다 (?step 없음 → ?step=0, 못 가는 단계 → 갈 수 있는 단계)
  useEffect(() => {
    if (stepParam === null) forwardCount.current = 0; // 새로 시작했으니 넘어온 기록도 0부터
    if (stepParam !== step) {
      const params = new URLSearchParams(searchParams.toString());
      params.set("step", String(step));
      router.replace(`?${params.toString()}`, { scroll: false });
    }
  }, [router, searchParams, stepParam, step]);

  /** 다음 단계로: 브라우저 기록을 하나 쌓는다 (push). 화면 맨 위로 스크롤도 같이 된다 */
  const goTo = (next: number) => {
    forwardCount.current += 1;
    router.push(hrefFor(next));
  };

  /** 왼쪽 위 화살표 */
  const goBack = () => {
    if (step === 0) {
      router.push(exitHref);
    } else if (forwardCount.current > 0) {
      // 이 화면에서 넘어온 기록이 있으면 브라우저 뒤로가기와 똑같이
      forwardCount.current -= 1;
      router.back();
    } else {
      // 새로고침 직후처럼 기록을 모를 때는 이전 단계로 주소만 바꾼다
      router.replace(hrefFor(step - 1));
    }
  };

  return { step, stepParam, goTo, goBack };
}
