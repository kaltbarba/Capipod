import { MIN_PLAYERS } from "@/constants";
import { createGame } from "@/game/createGame";
import {
  RoomError,
  TurnStage,
  type Room,
  type RoomMember,
  type RoomResult,
} from "@types";

export function startRoomGame({
  room,
  token,
  random = Math.random,
}: {
  room: Room;
  token: RoomMember["token"];
  random?: () => number;
}): RoomResult {
  const { game, hostToken, members } = room;
  if (token !== hostToken) return { room: null, error: RoomError.notHost };
  if (game && game.stage !== TurnStage.end)
    return { room: null, error: RoomError.gameStarted };
  if (members.length < MIN_PLAYERS)
    return { room: null, error: RoomError.notEnoughPlayers };

  return {
    room: {
      ...room,
      game: createGame({ playerConfigs: members, random }),
      logs: [],
    },
    error: null,
  };
}
