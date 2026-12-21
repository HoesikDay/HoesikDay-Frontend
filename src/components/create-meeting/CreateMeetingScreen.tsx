"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { useIsClient } from "@/hooks/useIsClient";
import { useUrlStep } from "@/hooks/useUrlStep";
import type { MeetingType } from "@/types/meeting";

import {
  clearDraft,
  getFinishedCount,
  loadDraft,
  saveDraft,
  subscribeFinished,
} from "./draftStorage";
import CreateMeetingSteps from "./CreateMeetingSteps";
import { toDateKey } from "./format";
import { copyByType, furthestAllowedStep, initialDraft, LAST_STEP } from "./meetingFlow";
import { fetchSavedOffice } from "./savedOffice";
import AddPlaceSheet from "./sheets/AddPlaceSheet";
import TimeWheelSheet from "./sheets/TimeWheelSheet";
import type { MeetingDraft } from "./types";

/**
 * 회식 만들기 (Figma 03-01 ~ 03-17, 03N-01 ~ 03N-04).
 *
 * 저장해 둔 입력값은 브라우저(sessionStorage)에만 있어서 서버는 모른다.
 * 서버가 그린 화면과 브라우저가 그린 화면이 달라지지 않게(hydration 오류),
 * 서버와 첫 화면에서는 아무것도 그리지 않고 브라우저에서만 본 화면을 그린다
 */
export default function CreateMeetingScreen() {
  const isClient = useIsClient();
  // 회식을 다 만들면 숫자가 바뀌어서 입력 화면이 처음 상태로 다시 그려진다
  const finishedCount = useSyncExternalStore(subscribeFinished, getFinishedCount, () => 0);
  if (!isClient) return <main className="min-h-dvh bg-white" />;
  return <CreateMeetingFlow key={finishedCount} />;
}

/**
 * 페이지 하나에서 주소의 ?step= 값만 바꿔 가며 6단계를 보여준다.
 * - 단계마다 브라우저 기록이 남아서, 폰 뒤로가기 제스처도 한 단계씩 돌아간다
 * - 입력값은 draft 하나에 모아 sessionStorage에 저장 → 새로고침해도 유지된다
 */
function CreateMeetingFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // 처음 화면이 그려질 때 한 번만: 홈에서 새로 들어왔으면(?step 없음) 새로 시작,
  // 새로고침·뒤로가기로 돌아왔으면(?step 있음) 저장해 둔 값을 이어서 쓴다
  const [saved] = useState(() => {
    if (!searchParams.has("step")) {
      clearDraft();
      return null;
    }
    return loadDraft();
  });
  // 종류를 아직 안 골랐으면 null (카드 둘 다 선택 안 된 상태로 보이게)
  const [pickedType, setPickedType] = useState<MeetingType | null>(saved?.pickedType ?? null);
  const [draft, setDraft] = useState<MeetingDraft>(saved?.draft ?? initialDraft);
  const [sheet, setSheet] = useState<"place" | "time" | null>(null);

  // 앞 단계를 안 채웠으면 들어갈 수 있는 단계까지만 보여준다
  const { step, stepParam, goTo, goBack } = useUrlStep({
    lastStep: LAST_STEP,
    allowedStep: furthestAllowedStep(pickedType, draft),
    exitHref: "/",
  });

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

  // 뒤로가기 등으로 단계가 바뀌면 열려 있던 시트는 닫는다
  // (useEffect 대신 그리는 중에 바로 바꾸는 React 권장 방식)
  const [sheetStep, setSheetStep] = useState(step);
  if (sheetStep !== step) {
    setSheetStep(step);
    setSheet(null);
  }

  // 지난번 회사 주소를 미리 채운다. 그사이 직접 고르거나 지웠으면 건드리지 않는다
  const addressTouched = useRef(false);
  useEffect(() => {
    let ignore = false;
    addressTouched.current = false;
    fetchSavedOffice().then((office) => {
      if (ignore || !office || addressTouched.current) return;
      setDraft((current) => (current.address ? current : { ...current, address: office }));
    });
    return () => {
      ignore = true;
    };
  }, []);

  // 입력값이 바뀔 때마다 저장
  useEffect(() => {
    saveDraft({ pickedType, draft });
  }, [pickedType, draft]);

  const update = (patch: Partial<MeetingDraft>) =>
    setDraft((current) => ({ ...current, ...patch }));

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
    if (!draft.address) return;
    // 다음은 방장 정보 입력 (Figma 04). 회식은 거기서 "회식방 열기"를 눌러야 만들어진다
    saveDraft({ pickedType, draft });
    router.push("/meetings/new/host");
  };

  const closeSheet = useCallback(() => setSheet(null), []);

  return (
    <>
      <CreateMeetingSteps
        step={step}
        pickedType={pickedType}
        draft={draft}
        goTo={goTo}
        goBack={goBack}
        update={update}
        onSelectType={selectType}
        onAddressChange={(address) => {
          addressTouched.current = true;
          update({ address });
        }}
        onOpenSheet={setSheet}
        onSubmit={submit}
      />

      {sheet === "place" && draft.address && (
        <AddPlaceSheet
          officeAddressKey={draft.address.addressKey}
          added={draft.places}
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
