/** 바텀시트 아래 취소 / 확인 버튼 한 쌍 (디자인 시스템 Dialog Pair) */
export default function DialogButtons({
  onCancel,
  onConfirm,
  confirmDisabled,
  confirmLabel = "확인",
}: {
  onCancel: () => void;
  onConfirm: () => void;
  confirmDisabled?: boolean;
  confirmLabel?: string;
}) {
  return (
    <div className="flex shrink-0 gap-2.5">
      <button
        type="button"
        onClick={onCancel}
        className="h-14 flex-1 rounded-xl bg-gray-100 text-heading font-bold text-gray-800"
      >
        취소
      </button>
      <button
        type="button"
        onClick={onConfirm}
        disabled={confirmDisabled}
        className="h-14 flex-1 rounded-xl bg-primary text-heading font-bold text-white transition-colors disabled:bg-gray-200 disabled:text-gray-400"
      >
        {confirmLabel}
      </button>
    </div>
  );
}
