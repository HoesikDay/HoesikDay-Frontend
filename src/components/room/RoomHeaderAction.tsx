import Image from "next/image";

import logoutIcon from "@/assets/icons/logout.svg";
import settingsIcon from "@/assets/icons/settings.svg";

/** 회식방 오른쪽 위 버튼: 방장은 회식 설정, 참석자는 나가기 (방장은 나갈 수 없고 설정에서 삭제한다) */
export default function RoomHeaderAction({
  host,
  onOpenSettings,
  onLeave,
}: {
  host: boolean;
  onOpenSettings: () => void;
  onLeave: () => void;
}) {
  return host ? (
    <button
      type="button"
      onClick={onOpenSettings}
      aria-label="회식 설정"
      className="flex size-10 items-center justify-center"
    >
      <Image src={settingsIcon} alt="" draggable={false} />
    </button>
  ) : (
    <button
      type="button"
      onClick={onLeave}
      aria-label="회식방 나가기"
      className="flex size-10 items-center justify-center"
    >
      <Image src={logoutIcon} alt="" draggable={false} />
    </button>
  );
}
