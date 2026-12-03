"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { CtaButton } from "@/components/common/BottomCta";
import type { MeetingType } from "@/types/meeting";

import { clearDraft, loadDraft, saveDraft } from "./draftStorage";
import { toDateKey } from "./format";
import AddPlaceSheet from "./sheets/AddPlaceSheet";
import TimeWheelSheet from "./sheets/TimeWheelSheet";
import StepLayout from "./StepLayout";
import AddressStep from "./steps/AddressStep";
import DateStep from "./steps/DateStep";
import NameStep from "./steps/NameStep";
import PlaceStep from "./steps/PlaceStep";
import TimeStep from "./steps/TimeStep";
import TypeStep from "./steps/TypeStep";
import type { MeetingDraft } from "./types";

/** 공식 회식과 번개가 다른 부분만 모아둔 표 */
const copyByType = {
  official: {
    placeDescription: "후보를 올려두면 멤버들이 투표해요. 나중에 올려도 돼요",
    dateDescription: "후보 날짜를 모두 골라주세요. 멤버들이 되는 날을 투표해요",
    submitLabel: "회식 만들기",
    defaultStart: 19 * 60, // 오후 7:00
  },
  flash: {
    placeDescription: "후보를 올려두면 같이 투표해요. 참여자도 나중에 더 올릴 수 있어요",
    dateDescription:
      "오늘이 골라져 있어요. 다른 날도 더 고를 수 있고, 참여자도 나중에 올릴 수 있어요",
    submitLabel: "번개 만들기",
    defaultStart: 19 * 60 + 30, // 오후 7:30
  },
} satisfies Record<MeetingType, unknown>;

const initialDraft: MeetingDraft = {
  type: "official",
  name: "",
  address: null,
  places: [],
  dates: [],
  startMinutes: copyByType.official.defaultStart,
  duration: "2.5h",
  budget: null,
};

/** 0 종류 → 1 이름 → 2 회사 주소 → 3 장소 후보 → 4 날짜 후보 → 5 시간 */
const LAST_STEP = 5;

/**
 * 앞 단계를 다 채워야 들어갈 수 있는 가장 먼 단계.
 * 예) 이름이 비어 있는데 주소에 ?step=4 로 들어오면 이름 단계(1)로 돌려보낸다
 */
function furthestAllowedStep(pickedType: MeetingType | null, draft: MeetingDraft) {
  if (!pickedType) return 0;
  if (!draft.name.trim()) return 1;
  if (!draft.address) return 2;
  return LAST_STEP; // 장소·날짜는 건너뛸 수 있다
}

/** 주소의 ?step= 값을 0 ~ 5 숫자로. 없거나 이상하면 null */
function parseStep(value: string | null) {
  if (value === null || !/^\d$/.test(value)) return null;
  return Math.min(Number(value), LAST_STEP);
}

const subscribeNothing = () => () => {};

/**
 * 회식 만들기 (Figma 03-01 ~ 03-17, 03N-01 ~ 03N-04).
 *
 * 저장해 둔 입력값은 브라우저(sessionStorage)에만 있어서 서버는 모른다.
 * 서버가 그린 화면과 브라우저가 그린 화면이 달라지지 않게(hydration 오류),
 * 서버와 첫 화면에서는 아무것도 그리지 않고 브라우저에서만 본 화면을 그린다
 */
export default function CreateMeetingScreen() {
  const isBrowser = useSyncExternalStore(
    subscribeNothing,
    () => true, // 브라우저
    () => false, // 서버 + 브라우저의 첫 화면(hydration)
  );
  if (!isBrowser) return <main className="min-h-dvh bg-white" />;
  return <CreateMeetingFlow />;
}

/**
 * 페이지 하나에서 주소의 ?step= 값만 바꿔 가며 6단계를 보여준다.
 * - 단계마다 브라우저 기록이 남아서, 폰 뒤로가기 제스처도 한 단계씩 돌아간다
 * - 입력값은 draft 하나에 모아 sessionStorage에 저장 → 새로고침해도 유지된다
 */
function CreateMeetingFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const stepParam = parseStep(searchParams.get("step"));

  // 처음 화면이 그려질 때 한 번만: 홈에서 새로 들어왔으면(?step 없음) 새로 시작,
  // 새로고침·뒤로가기로 돌아왔으면(?step 있음) 저장해 둔 값을 이어서 쓴다
  const [saved] = useState(() => {
    if (stepParam === null) {
      clearDraft();
      return null;
    }
    return loadDraft();
  });
  // 종류를 아직 안 골랐으면 null (카드 둘 다 선택 안 된 상태로 보이게)
  const [pickedType, setPickedType] = useState<MeetingType | null>(saved?.pickedType ?? null);
  const [draft, setDraft] = useState<MeetingDraft>(saved?.draft ?? initialDraft);
  const [sheet, setSheet] = useState<"place" | "time" | null>(null);

  // Next.js는 다른 페이지로 가도 이 화면을 지우지 않고 숨겨 뒀다가 다시 보여준다 (state도 그대로).
  // 그래서 홈에서 "새 회식 만들기"로 다시 들어오면(?step 없음) 여기서 직접 처음 상태로 되돌린다.
  // (뒤로가기로 ?step=3 같은 주소에 돌아온 경우는 그대로 이어서)
  const [prevStepParam, setPrevStepParam] = useState(stepParam);
  if (prevStepParam !== stepParam) {
    setPrevStepParam(stepParam);
    if (stepParam === null) {
      setPickedType(null);
      setDraft(initialDraft);
      setSheet(null);
    }
  }

  // 앞 단계를 안 채웠으면 들어갈 수 있는 단계까지만 보여준다
  const allowedStep = furthestAllowedStep(pickedType, draft);
  const step = Math.min(stepParam ?? 0, allowedStep);

  // 뒤로가기 등으로 단계가 바뀌면 열려 있던 시트는 닫는다
  // (useEffect 대신 그리는 중에 바로 바꾸는 React 권장 방식)
  const [sheetStep, setSheetStep] = useState(step);
  if (sheetStep !== step) {
    setSheetStep(step);
    setSheet(null);
  }

  // 지금 이 화면에서 앞으로 몇 번 넘어왔는지. 뒤로 돌아갈 기록이 있는지 판단할 때 쓴다
  const forwardCount = useRef(0);

  // 주소를 실제 보여주는 단계에 맞춘다 (?step 없음 → ?step=0, 못 가는 단계 → 갈 수 있는 단계)
  useEffect(() => {
    if (stepParam === null) forwardCount.current = 0; // 새로 시작했으니 넘어온 기록도 0부터
    if (stepParam !== step) router.replace(`?step=${step}`, { scroll: false });
  }, [router, stepParam, step]);

  // 입력값이 바뀔 때마다 저장
  useEffect(() => {
    saveDraft({ pickedType, draft });
  }, [pickedType, draft]);

  const copy = copyByType[draft.type];
  const update = (patch: Partial<MeetingDraft>) =>
    setDraft((current) => ({ ...current, ...patch }));

  /** 다음 단계로: 브라우저 기록을 하나 쌓는다 (push). 화면 맨 위로 스크롤도 같이 된다 */
  const goTo = (next: number) => {
    forwardCount.current += 1;
    router.push(`?step=${next}`);
  };

  /** 왼쪽 위 화살표 */
  const goBack = () => {
    if (step === 0) {
      router.push("/");
    } else if (forwardCount.current > 0) {
      // 이 화면에서 넘어온 기록이 있으면 브라우저 뒤로가기와 똑같이
      forwardCount.current -= 1;
      router.back();
    } else {
      // 새로고침 직후처럼 기록을 모를 때는 이전 단계로 주소만 바꾼다
      router.replace(`?step=${step - 1}`);
    }
  };

  const selectType = (type: MeetingType) => {
    // 종류를 바꾸면 종류마다 다른 기본값을 다시 채운다.
    // 번개는 오늘 날짜가 미리 골라져 있다.
    if (type !== pickedType) {
      update({
        type,
        dates: type === "flash" ? [toDateKey(new Date())] : [],
        startMinutes: copyByType[type].defaultStart,
        budget: null,
      });
    }
    setPickedType(type);
    goTo(1);
  };

  const submit = () => {
    // TODO: 회식 생성 API가 생기면 draft를 보내고, 만들어진 회식 상세 화면으로 이동
    clearDraft();
    // replace: 다 만든 뒤 뒤로가기를 해도 만들기 화면으로 돌아오지 않게
    router.replace("/");
  };

  const closeSheet = useCallback(() => setSheet(null), []);

  return (
    <>
      {step === 0 && (
        <StepLayout
          step={0}
          onBack={goBack}
          title="어떤 회식인가요?"
          description="만드는 순서는 같아요. 후보를 누가 올리는지만 달라요"
        >
          <TypeStep selected={pickedType} onSelect={selectType} />
        </StepLayout>
      )}

      {step === 1 && (
        <StepLayout
          step={1}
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
      )}

      {step === 2 && (
        <StepLayout
          step={2}
          onBack={goBack}
          title={"회사 주소를\n알려주세요"}
          description="회사에서 회식 장소까지 걸리는 시간을 계산해요"
          cta={
            <CtaButton disabled={!draft.address} onClick={() => goTo(3)}>
              다음
            </CtaButton>
          }
        >
          <AddressStep address={draft.address} onChange={(address) => update({ address })} />
        </StepLayout>
      )}

      {step === 3 && (
        <StepLayout
          step={3}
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
            onAddClick={() => setSheet("place")}
            onRemove={(id) => update({ places: draft.places.filter((place) => place.id !== id) })}
          />
        </StepLayout>
      )}

      {step === 4 && (
        <StepLayout
          step={4}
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
      )}

      {step === 5 && (
        <StepLayout
          step={5}
          onBack={goBack}
          title={"몇 시에 시작해서\n얼마나 있을까요?"}
          description="끝나는 시간으로 막차와 심야 택시비를 계산해요"
          cta={<CtaButton onClick={submit}>{copy.submitLabel}</CtaButton>}
        >
          <TimeStep
            startMinutes={draft.startMinutes}
            duration={draft.duration}
            budget={draft.budget}
            showBudget={draft.type === "official"}
            onTimeClick={() => setSheet("time")}
            onDurationChange={(duration) => update({ duration })}
            onBudgetChange={(budget) => update({ budget })}
          />
        </StepLayout>
      )}

      {sheet === "place" && (
        <AddPlaceSheet
          onClose={closeSheet}
          onAdd={(candidate) => {
            update({ places: [...draft.places, candidate] });
            closeSheet();
          }}
        />
      )}

      {sheet === "time" && (
        <TimeWheelSheet
          startMinutes={draft.startMinutes}
          duration={draft.duration}
          onClose={closeSheet}
          onConfirm={(startMinutes) => {
            update({ startMinutes });
            closeSheet();
          }}
        />
      )}
    </>
  );
}
