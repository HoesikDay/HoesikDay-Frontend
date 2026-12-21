import { CtaButton } from "@/components/common/BottomCta";
import StepLayout from "@/components/common/StepLayout";
import type { MeetingType } from "@/types/meeting";

import { copyByType, LAST_STEP } from "./meetingFlow";
import AddressStep from "./steps/AddressStep";
import DateStep from "./steps/DateStep";
import NameStep from "./steps/NameStep";
import PlaceStep from "./steps/PlaceStep";
import TimeStep from "./steps/TimeStep";
import TypeStep from "./steps/TypeStep";
import type { CompanyAddress, MeetingDraft } from "./types";

/** 상단 진행 바 (6칸) */
const progressOf = (step: number) => ({
  step,
  total: LAST_STEP + 1,
  label: "회식 만들기 진행",
});

/** 회식 만들기 단계 하나의 화면 (제목·설명·하단 버튼·입력) */
export default function CreateMeetingSteps({
  step,
  pickedType,
  draft,
  goTo,
  goBack,
  update,
  onSelectType,
  onAddressChange,
  onOpenSheet,
  onSubmit,
}: {
  step: number;
  /** 종류를 아직 안 골랐으면 null */
  pickedType: MeetingType | null;
  draft: MeetingDraft;
  goTo: (step: number) => void;
  goBack: () => void;
  update: (patch: Partial<MeetingDraft>) => void;
  onSelectType: (type: MeetingType) => void;
  /** 회사 주소를 직접 고르거나 지웠을 때 (미리 채운 주소와 구분한다) */
  onAddressChange: (address: CompanyAddress | null) => void;
  onOpenSheet: (sheet: "place" | "time") => void;
  onSubmit: () => void;
}) {
  const copy = copyByType[draft.type];

  switch (step) {
    case 0:
      return (
        <StepLayout
          progress={progressOf(0)}
          onBack={goBack}
          title="어떤 회식인가요?"
          description="만드는 순서는 같아요. 후보를 누가 올리는지만 달라요"
        >
          <TypeStep selected={pickedType} onSelect={onSelectType} />
        </StepLayout>
      );

    case 1:
      return (
        <StepLayout
          progress={progressOf(1)}
          onBack={goBack}
          title={"모임 이름을\n정해주세요"}
          cta={
            <CtaButton disabled={!draft.name.trim()} onClick={() => goTo(2)}>
              다음
            </CtaButton>
          }
        >
          <NameStep
            name={draft.name}
            onChange={(name) => update({ name })}
            onSubmit={() => goTo(2)}
          />
        </StepLayout>
      );

    case 2:
      return (
        <StepLayout
          progress={progressOf(2)}
          onBack={goBack}
          title={"회사 주소를\n알려주세요"}
          description="회사에서 회식 장소까지 걸리는 시간을 계산해요"
          cta={
            <CtaButton disabled={!draft.address} onClick={() => goTo(3)}>
              다음
            </CtaButton>
          }
        >
          <AddressStep address={draft.address} onChange={onAddressChange} />
        </StepLayout>
      );

    case 3:
      return (
        <StepLayout
          progress={progressOf(3)}
          onBack={goBack}
          title={"생각해 둔 장소가\n있나요?"}
          description={copy.placeDescription}
          cta={
            draft.places.length > 0 ? (
              <CtaButton onClick={() => goTo(4)}>다음</CtaButton>
            ) : (
              <CtaButton variant="secondary" onClick={() => goTo(4)}>
                건너뛰기
              </CtaButton>
            )
          }
        >
          <PlaceStep
            places={draft.places}
            onAddClick={() => onOpenSheet("place")}
            onRemove={(id) => update({ places: draft.places.filter((place) => place.id !== id) })}
          />
        </StepLayout>
      );

    case 4:
      return (
        <StepLayout
          progress={progressOf(4)}
          onBack={goBack}
          title="언제 모이면 좋을까요?"
          description={copy.dateDescription}
          cta={
            draft.dates.length > 0 ? (
              <CtaButton onClick={() => goTo(5)}>{draft.dates.length}개 날짜로 다음</CtaButton>
            ) : (
              <CtaButton variant="secondary" onClick={() => goTo(5)}>
                건너뛰기
              </CtaButton>
            )
          }
        >
          <DateStep dates={draft.dates} onChange={(dates) => update({ dates })} />
        </StepLayout>
      );

    case 5:
      return (
        <StepLayout
          progress={progressOf(5)}
          onBack={goBack}
          title={"몇 시에 시작해서\n얼마나 있을까요?"}
          description="끝나는 시간으로 막차와 심야 택시비를 계산해요"
          cta={<CtaButton onClick={onSubmit}>{copy.submitLabel}</CtaButton>}
        >
          <TimeStep
            startMinutes={draft.startMinutes}
            duration={draft.duration}
            budget={draft.budget}
            showBudget={draft.type === "official"}
            onTimeClick={() => onOpenSheet("time")}
            onDurationChange={(duration) => update({ duration })}
            onBudgetChange={(budget) => update({ budget })}
          />
        </StepLayout>
      );

    default:
      return null;
  }
}
