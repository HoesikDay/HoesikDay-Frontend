import Image from "next/image";

import chevronRight from "@/assets/icons/chevron-right.svg";
import beerIcon from "@/assets/images/icons/beer.png";
import houseIcon from "@/assets/images/icons/house.png";
import linkIcon from "@/assets/images/icons/link.png";
import officeIcon from "@/assets/images/icons/office.png";
import peanutIcon from "@/assets/images/icons/peanut.png";
import personIcon from "@/assets/images/icons/person.png";
import Switch from "@/components/common/Switch";
import Tag from "@/components/common/Tag";
import { formatDislikes, formatHome } from "@/components/profile/format";
import type { Profile } from "@/types/profile";

import IconCircle from "../IconCircle";
import { avatarColorClass, isHost, memberName, orderedMembers } from "../roomLogic";
import type { Room, RoomMember } from "../types";

/**
 * 멤버 탭 (Figma 06-01 방장, 07-01 참석자).
 * 초대 링크 카드 → 멤버 목록 → 내 정보
 */
export default function MembersTab({
  room,
  profile,
  inviteUrl,
  onCopyInvite,
  onToggleRequired,
  onToggleAttending,
  onToggleDrinks,
  onEditHome,
  onEditOffice,
  onEditDiet,
}: {
  room: Room;
  profile: Profile;
  inviteUrl: string;
  onCopyInvite: () => void;
  onToggleRequired: (memberId: string) => void;
  onToggleAttending: (attending: boolean) => void;
  onToggleDrinks: (drinks: boolean) => void;
  onEditHome: () => void;
  onEditOffice: () => void;
  onEditDiet: () => void;
}) {
  const host = isHost(room);
  const me = room.members.find((member) => member.id === room.myId);
  const myName = profile.name || "나";

  /** 보조 문구: 불참 · 술 여부 · 못 먹는 음식(주황) */
  const describe = (member: RoomMember) => {
    const isMe = member.id === room.myId;
    const drinks = isMe ? profile.drinks : member.drinks;
    const myDislike = formatDislikes(profile);
    const dislike = isMe ? (myDislike === "없어요" ? "" : myDislike) : member.dislike;
    const plain = [member.attending ? null : "불참", drinks ? "술 마셔요" : "술 안 마셔요"]
      .filter(Boolean)
      .join(" · ");
    return (
      <>
        {plain}
        {dislike && (
          <>
            {" · "}
            <span className="text-orange-text">{dislike}</span>
          </>
        )}
      </>
    );
  };

  return (
    <div className="pt-[21px]">
      {/* 초대 링크 */}
      <div className="mx-6 flex h-[72px] items-center rounded-2xl bg-gray-50 pr-3.5 pl-3.5">
        <span className="flex size-[38px] shrink-0 items-center justify-center rounded-[10px] bg-gray-900">
          <Image src={linkIcon} alt="" sizes="24px" draggable={false} className="size-6" />
        </span>
        <div className="ml-3 min-w-0 flex-1">
          <p className="text-body font-bold text-gray-900">초대 링크</p>
          <p className="truncate text-caption text-gray-500">{inviteUrl}</p>
        </div>
        <button
          type="button"
          onClick={onCopyInvite}
          className="ml-3 h-8 w-12 shrink-0 rounded-sm bg-primary-50 text-caption font-bold text-primary-dark"
        >
          복사
        </button>
      </div>

      {/* 멤버 목록 */}
      <h2 className="mt-8 px-6 text-title2 text-gray-900">
        멤버 <span className="text-primary">{room.members.length}</span>
      </h2>
      <ul className="mt-[13px] px-6">
        {orderedMembers(room).map((member) => {
          const isMe = member.id === room.myId;
          const isMemberHost = member.id === room.hostId;
          const name = memberName(room, member, myName);
          return (
            <li key={member.id} className="flex h-[69px] items-center">
              <span
                className={`flex size-[42px] shrink-0 items-center justify-center rounded-full text-body font-bold text-white ${avatarColorClass[member.color]}`}
              >
                {name.slice(0, 1)}
              </span>
              <div className="ml-3.5 min-w-0 flex-1">
                <p className="truncate text-body font-bold text-gray-900">
                  {name}
                  {isMe && <span className="ml-1 text-caption text-gray-500">나</span>}
                </p>
                <p className="truncate text-caption text-gray-500">{describe(member)}</p>
              </div>
              {isMemberHost && <Tag className="ml-3">방장</Tag>}
              {!isMemberHost && member.required && <Tag className="ml-3">필수</Tag>}
              {/* 방장만, 공식 회식에서만 다른 멤버를 필수로 지정할 수 있다 */}
              {host && room.type === "official" && !isMemberHost && (
                <button
                  type="button"
                  onClick={() => onToggleRequired(member.id)}
                  className={`ml-3.5 h-8 w-[74px] shrink-0 rounded-sm text-caption font-bold ${
                    member.required
                      ? "bg-primary-50 text-primary-dark"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {member.required ? "필수 해제" : "필수 지정"}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {/* 내 정보 */}
      {me && (
        <>
          <div className="mt-[29px] h-3 bg-gray-100" />
          <section className="px-6 pt-6">
            <h2 className="text-title2 text-gray-900">내 정보</h2>
            <ul className="mt-[7px]">
              <li>
                <button
                  type="button"
                  onClick={onEditHome}
                  className="flex h-[69px] w-full items-center text-left"
                >
                  <IconCircle icon={houseIcon} />
                  <span className="ml-3.5 min-w-0 flex-1">
                    <span className="block text-body font-bold text-gray-900">집 주소</span>
                    <span className="block truncate text-caption text-gray-500">
                      {formatHome(profile.home)}
                    </span>
                  </span>
                  <span className="ml-3 shrink-0 text-caption text-gray-600">나만 보여요</span>
                  <Chevron />
                </button>
              </li>
              {/* 이 회식에서만 출발하는 회사 (다른 회식·내 정보의 회사는 그대로) */}
              <li>
                <button
                  type="button"
                  onClick={onEditOffice}
                  className="flex h-[69px] w-full items-center text-left"
                >
                  <IconCircle icon={officeIcon} />
                  <span className="ml-3.5 min-w-0 flex-1">
                    <span className="block text-body font-bold text-gray-900">출발 회사</span>
                    <span className="block truncate text-caption text-gray-500">
                      {room.office.roadAddress || "아직 안 정했어요"}
                    </span>
                  </span>
                  <span className="ml-3 shrink-0 text-caption text-gray-600">이 회식만</span>
                  <Chevron />
                </button>
              </li>
              <li className="flex h-[69px] items-center">
                <IconCircle icon={personIcon} />
                <span className="ml-3.5 flex-1 text-body font-bold text-gray-900">참석</span>
                <Switch checked={me.attending} onChange={onToggleAttending} label="참석" />
              </li>
              <li className="flex h-[69px] items-center">
                <IconCircle icon={beerIcon} />
                <span className="ml-3.5 min-w-0 flex-1">
                  <span className="block text-body font-bold text-gray-900">술 마셔요</span>
                  <span className="block text-caption text-gray-500">메뉴 고를 때 참고해요</span>
                </span>
                <Switch checked={profile.drinks} onChange={onToggleDrinks} label="술 마셔요" />
              </li>
              <li>
                <button
                  type="button"
                  onClick={onEditDiet}
                  className="flex h-[69px] w-full items-center text-left"
                >
                  <IconCircle icon={peanutIcon} />
                  <span className="ml-3.5 min-w-0 flex-1">
                    <span className="block text-body font-bold text-gray-900">못 먹는 음식</span>
                    <span className="block truncate text-caption text-gray-500">
                      {formatDislikes(profile)}
                    </span>
                  </span>
                  <Chevron />
                </button>
              </li>
            </ul>
          </section>
        </>
      )}
    </div>
  );
}

function Chevron() {
  return (
    <span className="ml-3.5 flex size-5 shrink-0 items-center justify-center">
      <Image src={chevronRight} alt="" draggable={false} />
    </span>
  );
}
