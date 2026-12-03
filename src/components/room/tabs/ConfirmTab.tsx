import Image from "next/image";

import chevronRight from "@/assets/icons/chevron-right.svg";
import calendarIcon from "@/assets/images/icons/calendar.png";
import houseIcon from "@/assets/images/icons/house.png";
import officeIcon from "@/assets/images/icons/office.png";
import pinIcon from "@/assets/images/icons/pin.png";
import { format24h } from "@/components/create-meeting/format";

import IconCircle from "../IconCircle";
import { mockRoutes, type RouteDirection } from "../route/routes";
import {
  bestDate,
  endMinutes,
  formatDateShort,
  formatSpan,
  formatWon,
  isHost,
  leadingPlace,
  minutesUntil,
  tallyDate,
} from "../roomLogic";
import type { Room } from "../types";

/**
 * 확정 탭.
 * - 확정 전 (Figma 06-07, 07-04): 지금 1위 날짜·장소
 * - 확정 후 (Figma 06-09, 09-01): 확정된 장소 + 가는 길 요약, 방장은 "확정 취소하기"
 */
export default function ConfirmTab({
  room,
  onCancelConfirm,
  onShowRoute,
}: {
  room: Room;
  onCancelConfirm: () => void;
  /** 가는 길 한 줄을 눌렀을 때 → 길 안내 화면 */
  onShowRoute: (direction: RouteDirection) => void;
}) {
  const confirmedDate = room.dates.find((date) => date.id === room.confirmed?.dateId);
  const confirmedPlace = room.places.find((place) => place.id === room.confirmed?.placeId);

  if (!room.confirmed || !confirmedDate || !confirmedPlace) {
    const date = bestDate(room);
    const place = leadingPlace(room);
    return (
      <div className="px-6 pt-[29px]">
        <h2 className="text-title1 text-gray-900">아직 확정 전이에요</h2>
        <p className="mt-[7px] text-sub text-gray-600">
          확정되면 시간·장소와 내 귀가 정보를 알려드려요
        </p>
        <p className="mt-6 text-caption text-gray-500">지금 1위</p>
        <ul className="mt-4 flex flex-col gap-[23px]">
          <LeaderRow
            icon={calendarIcon}
            title={date ? formatDateShort(date.date) : "아직 정해진 날짜가 없어요"}
            sub={
              date
                ? `${tallyDate(date, room.members).yes.length}명 가능`
                : "날짜 투표를 기다리고 있어요"
            }
          />
          <LeaderRow
            icon={pinIcon}
            title={place ? place.place.name : "아직 정해진 장소가 없어요"}
            sub={place ? `${place.voters.length}표` : "장소 투표를 기다리고 있어요"}
          />
        </ul>
      </div>
    );
  }

  const { place } = confirmedPlace;
  // 회사 → 식당: 가는 길 화면의 최적 경로 (시작 5분 전 도착)
  const [toPlace] = mockRoutes(room, confirmedPlace, "place", null);
  // 식당 → 집: 끝나는 시각부터 막차까지 여유
  const spare = minutesUntil(endMinutes(room), room.lastTrain);

  return (
    <div className="px-6 pt-5">
      <div className="flex items-center rounded-xl bg-surface-box py-4 pr-4 pl-[18px]">
        <div className="min-w-0 flex-1">
          <p className="text-caption text-gray-500">확정된 장소</p>
          <p className="mt-0.5 truncate text-lead font-bold text-gray-900">{place.name}</p>
          <p className="mt-px truncate text-caption text-gray-600">
            {[
              place.station,
              place.category,
              confirmedPlace.price ? `1인 ${formatWon(confirmedPlace.price)}` : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <a
          href={place.mapUrl ?? `https://map.naver.com/p/search/${encodeURIComponent(place.name)}`}
          target="_blank"
          rel="noreferrer"
          className="ml-3 flex h-[34px] w-[50px] shrink-0 items-center justify-center rounded-sm bg-white text-label font-bold text-gray-700"
        >
          지도
        </a>
      </div>

      <h2 className="mt-4 text-subtitle font-bold text-gray-900">가는 길</h2>
      <ul className="mt-[19px] flex flex-col gap-[30px]">
        <RouteRow
          icon={officeIcon}
          title="회사 → 식당"
          sub={`${format24h(toPlace.departAt)} 출발 · ${format24h(toPlace.arriveAt)} 도착 · 환승 ${toPlace.transfers}회`}
          minutes={toPlace.minutes}
          onClick={() => onShowRoute("place")}
        />
        <RouteRow
          icon={houseIcon}
          title="식당 → 집"
          sub={`막차 ${room.lastTrain} · 여유 ${formatSpan(spare)}`}
          minutes={confirmedPlace.myHome}
          onClick={() => onShowRoute("home")}
        />
      </ul>

      {isHost(room) && (
        <button
          type="button"
          onClick={onCancelConfirm}
          className="mt-[22px] -ml-0.5 h-8 px-0.5 text-caption text-gray-500"
        >
          확정 취소하기
        </button>
      )}
    </div>
  );
}

function LeaderRow({
  icon,
  title,
  sub,
}: {
  icon: typeof calendarIcon;
  title: string;
  sub: string;
}) {
  return (
    <li className="flex items-center">
      <IconCircle icon={icon} />
      <div className="ml-3.5 min-w-0">
        <p className="truncate text-body font-bold text-gray-900">{title}</p>
        <p className="text-caption text-gray-500">{sub}</p>
      </div>
    </li>
  );
}

function RouteRow({
  icon,
  title,
  sub,
  subClass = "text-gray-500",
  minutes,
  onClick,
}: {
  icon: typeof officeIcon;
  title: string;
  sub: string;
  subClass?: string;
  /** 모르면(집 미입력) null */
  minutes: number | null;
  onClick: () => void;
}) {
  return (
    <li>
      <button type="button" onClick={onClick} className="flex w-full items-center text-left">
        <IconCircle icon={icon} size={44} className="bg-surface-box" />
        <span className="ml-3.5 min-w-0 flex-1">
          <span className="block text-body font-bold text-gray-900">{title}</span>
          <span className={`block truncate text-caption ${subClass}`}>{sub}</span>
        </span>
        {minutes !== null && (
          <span className="ml-3 shrink-0 text-subtitle font-bold text-gray-900">{minutes}분</span>
        )}
        <span className="ml-1.5 flex size-5 shrink-0 items-center justify-center">
          <Image src={chevronRight} alt="" draggable={false} />
        </span>
      </button>
    </li>
  );
}
