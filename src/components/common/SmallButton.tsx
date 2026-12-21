import type { ButtonHTMLAttributes } from "react";

/**
 * 안내 문구 아래 작은 연보라 버튼 모양 (높이 38px).
 * 예: 다시 시도, 홈으로, 회식방으로, 집 주소 입력하기.
 * 링크(<Link>)에도 같은 모양을 쓰려고 class만 따로 꺼내 둔다. 위 여백(mt-5 등)은 쓰는 곳에서 붙인다.
 */
export const smallButtonClass =
  "flex h-[38px] items-center rounded-md bg-primary-50 px-4 text-label font-bold text-primary-dark";

export default function SmallButton({
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={`${smallButtonClass} ${className}`} {...props} />;
}
