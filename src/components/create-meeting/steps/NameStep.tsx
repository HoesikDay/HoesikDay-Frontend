/** 2단계: 모임 이름. 아래 줄만 있는 큰 입력창 (디자인 시스템 Input/Text) */
export default function NameStep({
  name,
  onChange,
  onSubmit,
}: {
  name: string;
  onChange: (name: string) => void;
  onSubmit: () => void;
}) {
  return (
    <form
      onSubmit={(event) => {
        // 키보드의 "완료/엔터"로도 다음 단계로
        event.preventDefault();
        if (name.trim()) onSubmit();
      }}
    >
      <input
        value={name}
        onChange={(event) => onChange(event.target.value)}
        placeholder="12월 팀 송년회"
        maxLength={30}
        autoFocus
        enterKeyHint="next"
        aria-label="모임 이름"
        className="h-[60px] w-full border-b border-gray-200 bg-transparent px-0.5 text-[24px] font-bold text-gray-900 outline-none placeholder:text-gray-300 focus:border-primary"
      />
    </form>
  );
}
