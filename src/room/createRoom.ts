import { ROOM_CODE_CHARACTERS, ROOM_CODE_LENGTH } from "@/constants";
import type { PlayerConfig, RoomMember, RoomResult } from "@types";
import { validateMember } from "./validateMember";

function createRoomCode(random: () => number): string {
  return Array.from(
    { length: ROOM_CODE_LENGTH },
    () =>
      ROOM_CODE_CHARACTERS[Math.floor(random() * ROOM_CODE_CHARACTERS.length)],
  ).join("");
}

export function createRoom({
  playerConfig: { name, color },
  token,
  random = Math.random,
}: {
  playerConfig: PlayerConfig;
  token: RoomMember["token"];
  random?: () => number;
}): RoomResult {
  const host: RoomMember = { name: name.trim(), color, token };
  const error = validateMember({ members: [], newMember: host });
  if (error) return { room: null, error };

  return {
    room: {
      code: createRoomCode(random),
      hostToken: token,
      members: [host],
      game: null,
      logs: [],
    },
    error: null,
  };
}
