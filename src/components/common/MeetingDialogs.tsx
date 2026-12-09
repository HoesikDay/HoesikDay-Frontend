import ConfirmDialog from "./ConfirmDialog";

interface Props {
  onCancel: () => void;
  onConfirm: () => void;
}

/** 회식 삭제 확인창 (Figma 11-07). 회식 설정, 홈 완료 회식 밀기(방장)에서 같이 쓴다 */
export function DeleteMeetingDialog(props: Props) {
  return (
    <ConfirmDialog
      title="회식을 삭제할까요?"
      description={
        <>
          삭제하면 되돌릴 수 없고,
          <br />
          초대된 멤버 모두의 목록에서 사라져요
        </>
      }
      confirmLabel="삭제하기"
      {...props}
    />
  );
}

/** 회식방 나가기 확인창 (Figma 11-08). 회식방 오른쪽 위, 홈 완료 회식 밀기(참석자)에서 같이 쓴다 */
export function LeaveMeetingDialog(props: Props) {
  return (
    <ConfirmDialog
      title="회식방에서 나갈까요?"
      description={
        <>
          나가면 투표와 내 정보가 이 회식에서 사라져요.
          <br />
          링크로 다시 들어올 수 있어요
        </>
      }
      confirmLabel="나가기"
      {...props}
    />
  );
}
