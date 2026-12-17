/** 켜고 끄는 토글 (50×30). 켜지면 보라색, 동그라미가 오른쪽으로. disabled면 흐리게, 눌리지 않는다 */
export default function Switch({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** 화면 낭독기가 읽을 이름 */
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-[30px] w-[50px] shrink-0 rounded-pill transition-colors duration-200 disabled:opacity-40 ${
        checked ? "bg-primary" : "bg-gray-200"
      }`}
    >
      <span
        className={`absolute top-[3px] left-[3px] size-6 rounded-xl bg-white shadow-[0_2px_4px_rgb(0_0_0/0.15)] transition-transform duration-200 ${
          checked ? "translate-x-5" : ""
        }`}
      />
    </button>
  );
}
