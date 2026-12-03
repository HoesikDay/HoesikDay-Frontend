import type { InputHTMLAttributes, ReactNode } from "react";

/** 흰 바탕 테두리 입력창 (높이 54px, 17px 글자). 누르면 테두리가 보라색 */
export const textInputClass =
  "h-[54px] w-full rounded-lg border border-gray-200 bg-white px-[17px] text-heading text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-primary";

export default function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={textInputClass} {...props} />;
}

/** 입력창 위의 작은 이름표 (13px, 회색) + 입력창 */
export function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-caption font-medium text-gray-600">
        {label}
      </label>
      <div className="mt-2">{children}</div>
    </div>
  );
}
