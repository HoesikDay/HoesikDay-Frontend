import { textInputClass } from "./TextInput";

/**
 * 금액 입력창. 숫자만 받고 세 자리마다 쉼표를 찍어 보여준다.
 * 값은 숫자(원)로 주고받는다. 비어 있으면 null
 */
export default function AmountInput({
  value,
  onChange,
  placeholder,
  id,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
  placeholder?: string;
  id?: string;
}) {
  return (
    <input
      id={id}
      inputMode="numeric"
      value={value === null ? "" : value.toLocaleString("ko-KR")}
      onChange={(event) => {
        const digits = event.target.value.replace(/\D/g, "").slice(0, 9);
        onChange(digits ? Number(digits) : null);
      }}
      placeholder={placeholder}
      className={textInputClass}
    />
  );
}
