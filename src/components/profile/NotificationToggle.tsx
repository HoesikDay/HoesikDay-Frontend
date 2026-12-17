"use client";

import Switch from "@/components/common/Switch";

import { usePushToggle, type PushToggleStatus } from "./usePushToggle";

/** 켤 수 없을 때 토글 아래에 보여 줄 안내 */
const guides: Partial<Record<PushToggleStatus, string>> = {
  "ios-browser":
    "아이폰은 홈 화면에 추가한 뒤 알림을 받을 수 있어요. 사파리 아래쪽 공유 버튼을 누르고 '홈 화면에 추가'를 골라 주세요.",
  unsupported: "이 브라우저는 알림을 지원하지 않아요. 크롬이나 사파리에서 열어 주세요.",
  denied: "알림이 차단돼 있어요. 브라우저 설정의 사이트 권한에서 회식날 알림을 허용해 주세요.",
};

/**
 * 회식 알림 켜기/끄기 (내 정보 화면).
 * 회식이 확정·변경·취소되거나 시작 3시간 전이면 알림이 온다.
 * 바로 서버에 저장되고, 아래 "저장하기"와는 따로 움직인다.
 * 알림 기능을 쓸 수 없는 상황(내 정보 없음·서버 키 없음)이면 아무것도 그리지 않는다
 */
export default function NotificationToggle({ onError }: { onError: (message: string) => void }) {
  const { status, busy, toggle } = usePushToggle(onError);

  if (status === "loading" || status === "hidden") return null;
  const guide = guides[status];

  return (
    <section aria-label="알림">
      <div className="mt-[3px] h-3 bg-gray-100" />
      <div className="px-6 pt-5">
        <div className="flex items-center">
          <div className="min-w-0 flex-1">
            <p className="text-body font-bold text-gray-900">회식 알림</p>
            <p className="text-caption text-gray-500">확정되거나 회식 3시간 전에 알려 드려요</p>
          </div>
          <Switch
            checked={status === "on"}
            onChange={toggle}
            label="회식 알림"
            disabled={busy || guide !== undefined}
          />
        </div>
        {guide && (
          <p className="mt-3 rounded-xl bg-surface-box px-4 py-3 text-caption text-gray-600">
            {guide}
          </p>
        )}
      </div>
    </section>
  );
}
