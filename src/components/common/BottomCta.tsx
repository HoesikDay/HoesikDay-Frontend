import type { ButtonHTMLAttributes, ReactNode } from "react";

/**
 * 하단 큰 버튼 모양 (높이 56px).
 * - primary: 보라 (다음, 회식 만들기)
 * - secondary: 연보라 (건너뛰기)
 * - disabled 상태는 버튼의 disabled 속성으로 자동 적용 (회색)
 */
export type CtaVariant = "primary" | "secondary";

const variantClass: Record<CtaVariant, string> = {
  primary: "bg-primary text-white shadow-cta",
  secondary: "bg-primary-50 text-primary-dark shadow-cta",
};

export function ctaButtonClass(variant: CtaVariant = "primary") {
  return `flex h-14 w-full items-center justify-center rounded-xl text-heading font-bold transition-colors disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none ${variantClass[variant]}`;
}

export function CtaButton({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: CtaVariant }) {
  return <button type="button" className={`${ctaButtonClass(variant)} ${className}`} {...props} />;
}

/**
 * 화면 아래에 고정되는 버튼 영역.
 * 위쪽은 투명 → 흰색 그라데이션이라 뒤의 내용이 자연스럽게 가려진다.
 * 이 영역에 가려지지 않도록 본문 아래에 pb-[130px] 정도 여백을 둔다.
 */
export function BottomCtaBar({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-app bg-linear-to-b from-white/0 to-white to-28% px-5 pt-4 pb-[calc(12px+env(safe-area-inset-bottom))]">
      {children}
    </div>
  );
}

/** 큰 버튼 아래 작은 글자 버튼 (예: 건너뛰고 참여하기, 정보 수정하기) */
export function CtaSubButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className="mt-1 flex h-11 w-full items-center justify-center text-sub font-bold text-gray-500"
      {...props}
    />
  );
}
