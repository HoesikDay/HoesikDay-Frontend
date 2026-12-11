import {
  addDateOption,
  cancelDateVote,
  deleteDateOption,
  voteDateOption,
  type DateOptionsResponse,
} from "@/lib/roomApi";

import { dateAnswers, withDateOptions } from "./roomMapper";
import { currentRoom, saveRoom } from "./roomStore";
import type { Room, Vote } from "./types";

/**
 * 날짜 탭에서 바꾸는 것들. 서버가 바뀐 날짜 후보 목록 전체를 돌려주니 그대로 방에 넣는다.
 * 실패하면 에러를 던지고 화면 값은 그대로 둔다 (부르는 쪽에서 토스트)
 */

function apply(room: Room, response: DateOptionsResponse) {
  // 기다리는 동안 방이 바뀌었을 수 있으니 지금 방에 넣는다
  saveRoom(withDateOptions(currentRoom(room.id) ?? room, response));
}

/** 날짜 후보 추가. date는 "2026-12-18" */
export async function addDate(room: Room, date: string) {
  apply(room, await addDateOption(Number(room.id), date));
}

export async function deleteDate(room: Room, dateId: string) {
  apply(room, await deleteDateOption(Number(room.id), Number(dateId)));
}

/** 투표. 이미 고른 답을 다시 누르면 투표를 취소한다 (미응답으로) */
export async function voteDate(room: Room, dateId: string, vote: Vote) {
  const date = room.dates.find((item) => item.id === dateId);
  const roomId = Number(room.id);
  const response =
    date?.myVote === vote
      ? await cancelDateVote(roomId, Number(dateId))
      : await voteDateOption(roomId, Number(dateId), dateAnswers[vote]);
  apply(room, response);
}
