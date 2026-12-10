"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { CtaButton, CtaSubButton } from "@/components/common/BottomCta";
import StepLayout from "@/components/common/StepLayout";
import DietField from "@/components/profile/DietField";
import DrinkToggle from "@/components/profile/DrinkToggle";
import HomeField, { StationNotice, type HomeTab } from "@/components/profile/HomeField";
import NameField from "@/components/profile/NameField";
import OfficeField from "@/components/profile/OfficeField";
import { emptyProfile } from "@/components/profile/profileStorage";
import { useUrlStep } from "@/hooks/useUrlStep";
import { loadSession, removeSession, saveSession } from "@/lib/sessionStore";
import type { Address } from "@/types/location";
import type { Profile } from "@/types/profile";

import type { JoinMeeting } from "./joinMeeting";

export type JoinRole = "host" | "guest";
type StepKey = "name" | "office" | "home" | "taste";

/**
 * 역할별 단계.
 * 방장(Figma 04)은 회사를 회식 만들 때 이미 정해서 회사 단계가 없다.
 * 초대받은 사람(Figma 05)은 초대한 사람 회사가 기본인 회사 단계가 있다
 */
const stepsByRole: Record<JoinRole, StepKey[]> = {
  host: ["name", "home", "taste"],
  guest: ["name", "office", "home", "taste"],
};

/** 입력 중인 값: 내 정보 + 이 회식의 회사 (null = 초대한 사람과 같은 회사) */
export interface JoinDraft extends Profile {
  office: Address | null;
}

/**
 * 참여 정보 입력 (방장 Figma 04-01 ~ 04-06, 초대받은 사람 05-02 ~ 05-08).
 * 회식 만들기처럼 단계는 주소의 ?step= 값, 입력값은 sessionStorage에 둬서
 * 뒤로가기 제스처는 한 단계씩, 새로고침해도 입력값이 남는다
 */
export default function JoinSteps({
  meeting,
  role,
  savedProfile,
  exitHref,
  submitting = false,
  onFinish,
}: {
  meeting: JoinMeeting;
  role: JoinRole;
  /** 이 기기에 저장된 내 정보. 있으면 미리 채워 둔다 (예: 방장의 저장된 집 주소) */
  savedProfile: Profile | null;
  /** 첫 단계에서 뒤로 가면 갈 곳 */
  exitHref: string;
  /** 저장 요청을 보내는 중. 두 번 누르지 못하게 마지막 버튼을 끈다 */
  submitting?: boolean;
  /** 마지막 버튼. 잘 끝나면 true (실패하면 새로고침해도 입력값이 남게 지우지 않는다) */
  onFinish: (draft: JoinDraft) => boolean | Promise<boolean>;
}) {
  const searchParams = useSearchParams();
  const storageKey = `hoesikday:join:v1:${meeting.id}:${role}`;
  const startDraft = (): JoinDraft => ({ ...(savedProfile ?? emptyProfile), office: null });

  // 처음 들어왔으면(?step 없음) 새로 시작, 새로고침·뒤로가기로 돌아왔으면 이어서
  const [draft, setDraft] = useState<JoinDraft>(() => {
    if (!searchParams.has("step")) {
      removeSession(storageKey);
      return startDraft();
    }
    return loadSession<JoinDraft>(storageKey) ?? startDraft();
  });
  const [officeSearching, setOfficeSearching] = useState(false);
  const [homeTab, setHomeTab] = useState<HomeTab>(draft.home?.type ?? "address");

  const steps = stepsByRole[role];
  const lastStep = steps.length - 1;
  const indexOf = (key: StepKey) => steps.indexOf(key);

  // 이름과 집을 채워야 다음으로 갈 수 있다 (회사는 기본값이 있고, 취향은 건너뛸 수 있다)
  // 초대한 사람 회사를 쓸 수 없으면(meeting.office가 null) 회사도 골라야 한다
  const needsOffice = role === "guest" && meeting.office === null && draft.office === null;
  const allowedStep = !draft.name.trim()
    ? indexOf("name")
    : needsOffice
      ? indexOf("office")
      : !draft.home
        ? indexOf("home")
        : lastStep;
  const { step, stepParam, goTo, goBack } = useUrlStep({
    lastStep,
    allowedStep,
    exitHref,
  });

  // 다른 화면에 갔다가 ?step 없이 새로 들어오면 처음 상태로 (회식 만들기와 같은 이유)
  const [prevStepParam, setPrevStepParam] = useState(stepParam);
  if (prevStepParam !== stepParam) {
    setPrevStepParam(stepParam);
    if (stepParam === null) {
      const fresh = startDraft();
      setDraft(fresh);
      setHomeTab(fresh.home?.type ?? "address");
    }
  }

  // 단계가 바뀌면 회사 검색 중이던 상태는 닫는다
  const [prevStep, setPrevStep] = useState(step);
  if (prevStep !== step) {
    setPrevStep(step);
    setOfficeSearching(false);
  }

  // 입력값이 바뀔 때마다 저장
  useEffect(() => {
    saveSession(storageKey, draft);
  }, [storageKey, draft]);

  const update = (patch: Partial<JoinDraft>) => setDraft((current) => ({ ...current, ...patch }));
  const next = () => goTo(step + 1);
  const finish = async (value: JoinDraft) => {
    if (await onFinish(value)) removeSession(storageKey);
  };

  const progress = { step, total: steps.length, label: "참여 정보 입력 진행" };
  const common = { onBack: goBack, headerTitle: meeting.name, progress };

  switch (steps[step]) {
    case "name":
      return (
        <StepLayout
          {...common}
          title={role === "host" ? "방장님의\n이름을 알려주세요" : "회식에서 쓸\n이름을 알려주세요"}
          description="멤버들에게 이렇게 보여요"
          cta={
            <CtaButton disabled={!draft.name.trim()} onClick={next}>
              다음
            </CtaButton>
          }
        >
          <NameField name={draft.name} onChange={(name) => update({ name })} onSubmit={next} />
        </StepLayout>
      );

    case "office":
      return (
        <StepLayout
          {...common}
          title={"회사에서\n출발하시나요?"}
          description="회사에서 회식 장소까지 걸리는 시간을 계산해요"
          cta={
            officeSearching || needsOffice ? (
              <CtaButton disabled>이 회사로 할게요</CtaButton>
            ) : (
              <CtaButton onClick={next}>
                {draft.office ? "이 회사로 할게요" : "네, 같은 회사예요"}
              </CtaButton>
            )
          }
        >
          <OfficeField
            value={draft.office}
            onChange={(office) => update({ office })}
            inviter={{ name: meeting.hostName, office: meeting.office }}
            searching={officeSearching}
            onSearchingChange={setOfficeSearching}
          />
        </StepLayout>
      );

    case "home": {
      const pickedStation = homeTab === "station" && draft.home?.type === "station";
      return (
        <StepLayout
          {...common}
          title="집은 어디쯤인가요?"
          description={
            <>
              모두에게 공평한 장소와 막차 시간을 계산해요.
              <br />
              정확한 주소는 <b className="font-bold">나만</b> 볼 수 있어요.
            </>
          }
          cta={
            <>
              {pickedStation && (
                <div className="mb-[18px]">
                  <StationNotice />
                </div>
              )}
              <CtaButton disabled={draft.home?.type !== homeTab} onClick={next}>
                다음
              </CtaButton>
            </>
          }
        >
          <HomeField
            value={draft.home}
            onChange={(home) => update({ home })}
            tab={homeTab}
            onTabChange={setHomeTab}
          />
        </StepLayout>
      );
    }

    case "taste":
      return (
        <StepLayout
          {...common}
          title={"마지막으로\n취향을 알려주세요"}
          description="메뉴 선택할 때 참고해요"
          cta={
            role === "host" ? (
              <>
                <CtaButton disabled={submitting} onClick={() => finish(draft)}>
                  회식방 열기
                </CtaButton>
                <CtaSubButton
                  disabled={submitting}
                  onClick={() => {
                    // 건너뛰면 이 화면에서 바꾼 취향은 버리고 저장돼 있던 값(없으면 기본값) 그대로
                    const base = savedProfile ?? emptyProfile;
                    finish({
                      ...draft,
                      dislikes: base.dislikes,
                      customDislike: base.customDislike,
                      drinks: base.drinks,
                    });
                  }}
                >
                  건너뛰고 참여하기
                </CtaSubButton>
              </>
            ) : (
              <CtaButton disabled={submitting} onClick={() => finish(draft)}>
                회식 참여하기
              </CtaButton>
            )
          }
        >
          <DietField value={draft} onChange={update} />
          <div className="mt-6">
            <DrinkToggle
              checked={draft.drinks}
              onChange={(drinks) => update({ drinks })}
              withIcon
            />
          </div>
        </StepLayout>
      );
  }
}
