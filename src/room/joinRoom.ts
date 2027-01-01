import { MAX_PLAYERS } from "@/constants";
import {
  RoomError,
  type PlayerConfig,
  type Room,
  type RoomMember,
  type RoomResult,
} from "@types";
import { validateMember } from "./validateMember";

export function joinRoom({
  room,
  playerConfig: { name, color },
  token,
}: {
  room: Room;
  playerConfig: PlayerConfig;
  token: RoomMember["token"];
}): RoomResult {
  const { game, members } = room;
  if (game) return { room: null, error: RoomError.gameStarted };
  if (members.length >= MAX_PLAYERS)
    return { room: null, error: RoomError.roomFull };

  const newMember: RoomMember = { name: name.trim(), color, token };
  const error = validateMember({ members, newMember });
  if (error) return { room: null, error };

  return { room: { ...room, members: [...members, newMember] }, error: null };
}
