import type { ReactNode } from "react";

import { CtaButton, CtaSubButton } from "@/components/common/BottomCta";
import StepLayout from "@/components/common/StepLayout";
import { formatDislikes, formatHome } from "@/components/profile/format";
import type { Profile } from "@/types/profile";

/**
 * 재참여 · 지난번 정보로 (Figma 05-10).
 * 저장된 내 정보를 보여주고 그대로 참여하거나, 정보 수정으로 넘어간다.
 * 초대받은 사람과 방장이 같이 쓴다 (버튼 이름과 회사 안내만 다르다)
 */
export default function RejoinScreen({
  profile,
  officeNote,
  submitLabel,
  submitting = false,
  onBack,
  onJoin,
  onEdit,
}: {
  profile: Profile;
  /** 어느 회사로 참여하는지 안내 */
  officeNote: ReactNode;
  submitLabel: string;
  /** 저장 요청을 보내는 중. 두 번 누르지 못하게 버튼을 끈다 */
  submitting?: boolean;
  onBack: () => void;
  onJoin: () => void;
  onEdit: () => void;
}) {
  const rows = [
    { label: "이름", value: profile.name },
    { label: "집", value: formatHome(profile.home) },
    { label: "못 먹는 음식", value: formatDislikes(profile) },
    { label: "술", value: profile.drinks ? "마셔요" : "안 마셔요" },
  ];

  return (
    <StepLayout
      onBack={onBack}
      title={"지난번 정보로\n참여할까요?"}
      description="이 기기에 저장된 내 정보예요"
      cta={
        <>
          <CtaButton disabled={submitting} onClick={onJoin}>
            {submitLabel}
          </CtaButton>
          <CtaSubButton disabled={submitting} onClick={onEdit}>
            정보 수정하기
          </CtaSubButton>
        </>
      }
    >
      <dl className="rounded-[18px] bg-gray-50 px-[18px] py-1.5">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex h-[50px] items-center justify-between border-b border-gray-100 text-sub last:border-b-0"
          >
            <dt className="shrink-0 text-gray-500">{row.label}</dt>
            <dd className="ml-4 truncate font-bold text-gray-900">{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 px-1 text-caption text-gray-500">{officeNote}</p>
    </StepLayout>
  );
}
