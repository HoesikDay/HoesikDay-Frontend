import type { StaticImageData } from "next/image";

import mockupLastTrain from "@/assets/images/onboarding/mockup-last-train.png";
import mockupPlace from "@/assets/images/onboarding/mockup-place.png";
import mockupSchedule from "@/assets/images/onboarding/mockup-schedule.png";
import mockupSettle from "@/assets/images/onboarding/mockup-settle.png";
import notificationConfirmed from "@/assets/images/onboarding/notification-confirmed.png";

export interface OnboardingStep {
  badge: string;
  /** 첫 줄 (Medium) */
  lead: string;
  /** 둘째 줄 (Bold) */
  title: string;
  mockup: StaticImageData;
  mockupAlt: string;
  /** 장이 보일 때 폰 위로 내려오는 알림 배너 (선택) */
  notification?: StaticImageData;
}

// Figma 01-02 ~ 01-05
export const onboardingSteps: OnboardingStep[] = [
  {
    badge: "일정 투표",
    lead: "단톡방에서 날짜 세지 마세요",
    title: "다 같이 되는 날, 한 번에",
    mockup: mockupSchedule,
    mockupAlt: "날짜별로 가능한 인원을 보여주는 일정 투표 화면",
  },
  {
    badge: "공평한 장소",
    lead: "누구 집에서도 멀지 않게",
    title: "모두에게 공평한 동네 추천",
    mockup: mockupPlace,
    mockupAlt: "회사와 멤버 귀가 시간을 함께 따져 동네를 추천하는 화면",
  },
  {
    badge: "막차 · 택시비",
    lead: "끝나고 집 가는 길까지",
    title: "막차, 택시비 미리 알려줘요",
    mockup: mockupLastTrain,
    mockupAlt: "막차 시간과 택시비를 알려주는 귀가 안내 화면",
    notification: notificationConfirmed,
  },
  {
    badge: "번개 N빵",
    lead: "2차까지 깔끔하게",
    title: "정산은 1/N로 끝",
    mockup: mockupSettle,
    mockupAlt: "1차와 2차 금액을 나눠 보여주는 정산 화면",
  },
];
