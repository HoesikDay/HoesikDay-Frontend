"use client";

import Image from "next/image";
import { useState } from "react";

import checkIcon from "@/assets/icons/check.svg";
import { CtaButton } from "@/components/common/BottomCta";
import BottomSheet from "@/components/common/BottomSheet";

import { bestDate, formatDateShort, leadingPlace, sortPlaces, sortedDates } from "../roomLogic";
import type { Room } from "../types";

/**
 * 확정하기 시트 (Figma 06-08, 06B-05).
 * 날짜 하나, 장소 하나를 골라 "확정하고 알리기".
 * 처음 선택: 이미 확정된 값이 있으면 그것, 없으면 1위
 */
export default function ConfirmSheet({
  room,
  onClose,
  onConfirm,
}: {
  room: Room;
  onClose: () => void;
  onConfirm: (dateId: string, placeId: string) => void;
}) {
  const dates = sortedDates(room);
  const places = sortPlaces(room.places, "votes");
  const [dateId, setDateId] = useState(
    () => room.confirmed?.dateId ?? (bestDate(room) ?? dates[0])?.id ?? null,
  );
  const [placeId, setPlaceId] = useState(
    () => room.confirmed?.placeId ?? (leadingPlace(room) ?? places[0])?.id ?? null,
  );

  return (
    <BottomSheet onClose={onClose} label="확정하기">
      <h2 className="text-title3 text-gray-900">이렇게 확정할까요?</h2>
      <p className="mt-1.5 text-sub text-gray-600">확정하면 멤버 모두에게 알림이 가요</p>

      <p className="mt-3 text-caption font-bold text-gray-500">날짜</p>
      <ul className="mt-2">
        {dates.map((date) => {
          const note = `${date.yesCount}명 가능${date.requiredUnavailable ? " · 필수 멤버 불가" : ""}`;
          return (
            <Option
              key={date.id}
              label={formatDateShort(date.date)}
              note={note}
              selected={date.id === dateId}
              onSelect={() => setDateId(date.id)}
            />
          );
        })}
      </ul>

      <p className="mt-4 text-caption font-bold text-gray-500">장소</p>
      <ul className="mt-2">
        {places.map((candidate) => (
          <Option
            key={candidate.id}
            label={candidate.place.name}
            note={`${candidate.voteCount}표`}
            selected={candidate.id === placeId}
            onSelect={() => setPlaceId(candidate.id)}
          />
        ))}
      </ul>

      <div className="mt-5 shrink-0">
        <CtaButton
          disabled={!dateId || !placeId}
          onClick={() => dateId && placeId && onConfirm(dateId, placeId)}
        >
          확정하고 알리기
        </CtaButton>
      </div>
    </BottomSheet>
  );
}

function Option({
  label,
  note,
  selected,
  onSelect,
}: {
  label: string;
  note: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        className={`flex h-[52px] w-full items-center rounded-md px-3 text-left ${
          selected ? "bg-primary-25" : ""
        }`}
      >
        <span
          className={`min-w-0 flex-1 truncate text-body ${selected ? "font-bold text-primary" : "font-medium text-gray-900"}`}
        >
          {label} <span className="text-caption font-normal text-gray-400">{note}</span>
        </span>
        {selected && <Image src={checkIcon} alt="" draggable={false} className="ml-3 shrink-0" />}
      </button>
    </li>
  );
}
