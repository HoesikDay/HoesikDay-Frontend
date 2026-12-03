/**
 * 이름 입력 (아래 줄만 있는 큰 입력창) + 직함 안내.
 * "멤버들에게 이렇게 보여요"는 화면 설명 자리에 둔다
 */
export default function NameField({
  name,
  onChange,
  onSubmit,
}: {
  name: string;
  onChange: (name: string) => void;
  /** 키보드의 "완료/엔터"를 눌렀을 때 */
  onSubmit: () => void;
}) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim()) onSubmit();
      }}
    >
      <input
        value={name}
        onChange={(event) => onChange(event.target.value)}
        placeholder="예) 김대리"
        maxLength={20}
        autoFocus
        enterKeyHint="next"
        aria-label="이름"
        className="h-[60px] w-full border-b-2 border-gray-200 bg-transparent px-0.5 text-[24px] font-bold text-gray-900 outline-none placeholder:text-gray-300 focus:border-primary"
      />
      <p className="mt-2.5 px-1 text-caption text-gray-500">
        직함까지 적으면 누가 누군지 알아보기 쉬워요
      </p>
    </form>
  );
}
