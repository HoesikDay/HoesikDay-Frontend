"use client";

import { useCallback, useState, type ReactNode } from "react";

import { BottomCtaBar, CtaButton } from "@/components/common/BottomCta";
import PageHeader from "@/components/common/PageHeader";
import type { Address, HomeAddress } from "@/types/location";
import type { Profile } from "@/types/profile";

import DrinkToggle from "./DrinkToggle";
import { formatDislikes, formatHome, formatOffice } from "./format";
import DietSheet from "./sheets/DietSheet";
import HomeSheet from "./sheets/HomeSheet";
import NameSheet from "./sheets/NameSheet";
import OfficeSheet from "./sheets/OfficeSheet";

type SheetName = "name" | "office" | "home" | "diet";

/**
 * 내 정보 수정 (Figma 05-11 ~ 05-15).
 * 항목마다 "변경"을 누르면 바텀시트가 열리고, 술 여부는 바로 토글한다.
 * - 회식 참여 중(inviter 있음): 회사 줄도 보이고, 하단 버튼은 "이 정보로 참여하기"
 * - 홈의 내 정보 아이콘: 회사 줄 없이(회사는 회식마다 정함), 하단 버튼은 "저장하기"
 */
export default function EditProfileScreen({
  initial,
  inviter,
  submitLabel,
  submitting = false,
  onBack,
  onSubmit,
  extra,
}: {
  initial: Profile;
  /**
   * 참여하는 회식의 초대한 사람. 있으면 회사 줄을 보여준다.
   * office가 null(초대한 사람 회사를 쓸 수 없음)이면 회사를 골라야 저장할 수 있다
   */
  inviter?: { name: string; office: HomeAddress | null };
  submitLabel: string;
  /** 저장 요청을 보내는 중. 두 번 누르지 못하게 하단 버튼을 끈다 */
  submitting?: boolean;
  onBack: () => void;
  onSubmit: (profile: Profile, office: Address | null) => void;
  /** 항목 아래에 덧붙일 내용 (내 정보 화면의 알림 켜기) */
  extra?: ReactNode;
}) {
  const [profile, setProfile] = useState(initial);
  // null = 초대한 사람과 같은 회사
  const [office, setOffice] = useState<Address | null>(null);
  const [sheet, setSheet] = useState<SheetName | null>(null);

  const update = (patch: Partial<Profile>) => {
    setProfile((current) => ({ ...current, ...patch }));
    setSheet(null);
  };
  const closeSheet = useCallback(() => setSheet(null), []);
  const needsOffice = inviter !== undefined && inviter.office === null && office === null;

  return (
    <main className="min-h-dvh bg-white pb-[130px]">
      <PageHeader onBack={onBack} title="내 정보 수정" />

      <div className="px-6 pt-2">
        <EditRow
          label="이름"
          value={profile.name || "아직 안 정했어요"}
          onChange={() => setSheet("name")}
        />
        {inviter && (
          <EditRow
            label="회사"
            value={formatOffice(office, inviter.office)}
            onChange={() => setSheet("office")}
          />
        )}
        <EditRow
          label="집"
          value={formatHome(profile.home)}
          onChange={() => setSheet("home")}
          last
        />
      </div>

      <div className="mt-[3px] h-3 bg-gray-100" />

      <div className="px-6 pt-1">
        <EditRow
          label="못 먹는 음식"
          value={formatDislikes(profile)}
          onChange={() => setSheet("diet")}
        />
        <div className="mt-3.5">
          <DrinkToggle
            checked={profile.drinks}
            onChange={(drinks) => setProfile({ ...profile, drinks })}
          />
        </div>
        <p className="mt-[30px] text-caption text-gray-500">
          못 먹는 음식과 술 여부는 멤버들에게 보여요
        </p>
      </div>

      {extra}

      <BottomCtaBar>
        <CtaButton
          disabled={!profile.name.trim() || needsOffice || submitting}
          onClick={() => onSubmit(profile, office)}
        >
          {submitLabel}
        </CtaButton>
      </BottomCtaBar>

      {sheet === "name" && (
        <NameSheet
          initial={profile.name}
          onClose={closeSheet}
          onConfirm={(name) => update({ name })}
        />
      )}
      {sheet === "office" && inviter && (
        <OfficeSheet
          initial={office}
          inviter={inviter}
          onClose={closeSheet}
          onConfirm={(next) => {
            setOffice(next);
            setSheet(null);
          }}
        />
      )}
      {sheet === "home" && (
        <HomeSheet
          initial={profile.home}
          onClose={closeSheet}
          onConfirm={(home) => update({ home })}
        />
      )}
      {sheet === "diet" && (
        <DietSheet
          initial={{ dislikes: profile.dislikes, customDislike: profile.customDislike }}
          onClose={closeSheet}
          onConfirm={(diet) => update(diet)}
        />
      )}
    </main>
  );
}

/** 항목 한 줄 (높이 82px): 이름표 + 값 + 오른쪽 "변경" 버튼 */
function EditRow({
  label,
  value,
  onChange,
  last = false,
}: {
  label: string;
  value: string;
  onChange: () => void;
  /** 마지막 줄은 아래 구분선 없음 */
  last?: boolean;
}) {
  return (
    <div className={`flex h-[82px] items-center ${last ? "" : "border-b border-gray-100"}`}>
      <div className="min-w-0 flex-1">
        <p className="text-label text-gray-500">{label}</p>
        <p className="mt-[3px] truncate text-heading font-bold text-gray-900">{value}</p>
      </div>
      <button
        type="button"
        onClick={onChange}
        aria-label={`${label} 변경`}
        className="ml-3 h-[34px] w-[50px] shrink-0 rounded-sm bg-surface-box text-label font-bold text-gray-700"
      >
        변경
      </button>
    </div>
  );
}
