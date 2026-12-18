import Image from "next/image";
import type { ReactNode } from "react";

import chevronRight from "@/assets/icons/chevron-right.svg";
import calendarIcon from "@/assets/images/icons/calendar.png";
import houseIcon from "@/assets/images/icons/house.png";
import officeIcon from "@/assets/images/icons/office.png";
import pinIcon from "@/assets/images/icons/pin.png";
import { format24h } from "@/components/create-meeting/format";
import type { HomeLocation } from "@/types/profile";

import IconCircle from "../IconCircle";
import type { RouteDirection } from "../route/routes";
import { useRoutes } from "../route/useRoutes";
import {
  bestDate,
  formatDateShort,
  formatSpan,
  formatWon,
  isHost,
  lastTrainStatus,
  leadingPlace,
} from "../roomLogic";
import type { Room } from "../types";

/** 식당 → 집 줄 아래 글자색: 여유(회색) / 임박(주황) / 끊김(빨강) */
const lastTrainColor = { ok: "text-gray-500", soon: "text-orange-text", missed: "text-red" };

/**
 * 확정 탭.
 * - 확정 전 (Figma 06-07, 07-04): 지금 1위 날짜·장소
 * - 확정 후 (Figma 06-09, 09-01·04·05): 확정된 장소 + 가는 길 요약, 방장은 "확정 취소하기"
 */
export default function ConfirmTab({
  room,
  home,
  onCancelConfirm,
  onShowRoute,
}: {
  room: Room;
  /** 내 집 (없으면 식당 → 집 줄에 입력 안내) */
  home: HomeLocation | null;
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
            sub={date ? `${date.yesCount}명 가능` : "날짜 투표를 기다리고 있어요"}
          />
          <LeaderRow
            icon={pinIcon}
            title={place ? place.place.name : "아직 정해진 장소가 없어요"}
            sub={place ? `${place.voteCount}표` : "장소 투표를 기다리고 있어요"}
          />
        </ul>
      </div>
    );
  }

  const { place } = confirmedPlace;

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

      {/* 지난 회식은 서버가 가는 길을 찾지 않는다 (ROUTE_409_2) */}
      {!room.done && (
        <>
          <h2 className="mt-4 text-subtitle font-bold text-gray-900">가는 길</h2>
          <ul className="mt-[19px] flex flex-col gap-[30px]">
            <PlaceRouteRow room={room} home={home} onClick={() => onShowRoute("place")} />
            <HomeRouteRow
              room={room}
              home={home}
              lastTrain={confirmedPlace.lastTrain}
              onClick={() => onShowRoute("home")}
            />
          </ul>
        </>
      )}

      {/* 지난 회식은 확정을 취소할 수 없다 (이미 끝난 회식을 다시 투표로 돌리지 않는다) */}
      {isHost(room) && !room.done && (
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

/** 회사 → 식당: 가는 길 화면의 최적 경로 (시작 5분 전 도착) */
function PlaceRouteRow({
  room,
  home,
  onClick,
}: {
  room: Room;
  home: HomeLocation | null;
  onClick: () => void;
}) {
  const { state } = useRoutes(room, "place", home);
  const best = state.status === "ready" ? state.routes[0] : undefined;
  const sub = best
    ? `${format24h(best.departAt)} 출발 · ${format24h(best.arriveAt)} 도착 · 환승 ${best.transfers}회`
    : state.status === "loading"
      ? "가는 길을 찾고 있어요"
      : state.status === "ready"
        ? "대중교통으로 가는 길이 없어요"
        : "가는 길을 불러오지 못했어요";
  return (
    <RouteRow
      icon={officeIcon}
      title="회사 → 식당"
      sub={sub}
      minutes={best?.minutes ?? null}
      onClick={onClick}
    />
  );
}

/**
 * 식당 → 집: 가는 길 화면의 최적 경로 시간 (회사 → 식당과 같은 카카오 기준).
 * 막차가 끊겨도 대중교통 시간을 그대로 보여 주고, 아래 줄에서 택시비를 알려 준다.
 * 아래 줄: 끝나는 시각부터 내 막차(이동 시간 응답)까지 여유. 끊기면 택시비(가는 길 응답의 taxi)
 */
function HomeRouteRow({
  room,
  home,
  lastTrain: lastTrainAt,
  onClick,
}: {
  room: Room;
  home: HomeLocation | null;
  /** 내 막차 출발 시각 "23:42" (장소 후보 이동 시간 응답). 모르면 null */
  lastTrain: string | null;
  onClick: () => void;
}) {
  const { state } = useRoutes(room, "home", home);
  const ready = home && state.status === "ready" ? state : undefined;
  const best = ready?.routes[0];
  const lastTrain = lastTrainStatus(room, lastTrainAt);
  const sub = !home
    ? "집 주소를 알려주시면 막차를 알려드려요"
    : !lastTrain
      ? room.travel === "loading"
        ? "막차를 확인하고 있어요"
        : "막차 시간을 알 수 없어요"
      : lastTrain.kind === "missed"
        ? // 택시비는 아래 줄에 따로 보여 준다. 못 받았으면 여기서 택시를 타야 한다고만 알린다
          ready?.taxi
          ? "막차 끊김"
          : "막차 끊김 · 택시를 타야 해요"
        : `막차 ${lastTrainAt} · 여유 ${formatSpan(lastTrain.spare)}`;
  const subClass = home && lastTrain ? lastTrainColor[lastTrain.kind] : "text-gray-500";
  // 택시비: 서버가 회식이 끝나는 시각 기준으로 계산해 준다. 막차와 상관없이 늘 보여 준다
  const taxi = ready?.taxi;
  return (
    <RouteRow
      icon={houseIcon}
      title="식당 → 집"
      sub={sub}
      subClass={subClass}
      minutes={best?.minutes ?? null}
      onClick={onClick}
      extra={
        taxi && (
          <>
            끝나고 택시 타면 약 <b className="font-bold text-gray-800">{formatWon(taxi.fare)}</b>
            {taxi.estimate && " (추정)"}
          </>
        )
      }
    />
  );
}

function RouteRow({
  icon,
  title,
  sub,
  subClass = "text-gray-500",
  minutes,
  onClick,
  extra,
}: {
  icon: typeof officeIcon;
  title: string;
  sub: string;
  subClass?: string;
  /** 모르면(집 미입력, 불러오는 중, 경로 없음) null */
  minutes: number | null;
  onClick: () => void;
  /** 줄 아래 덧붙이는 안내 (식당 → 집의 택시비). 글자 위치는 제목에 맞춘다 */
  extra?: ReactNode;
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
      {/* 아이콘(44px) + 간격(14px) 만큼 들여서 제목과 줄을 맞춘다 */}
      {extra && <p className="mt-2 pl-[58px] text-caption text-gray-500">{extra}</p>}
    </li>
  );
}
