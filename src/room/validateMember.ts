import { MAX_NAME_LENGTH, PLAYER_COLORS } from "@/constants";
import { RoomError, type RoomMember } from "@types";

export function validateMember({
  members,
  newMember: { name, color },
}: {
  members: RoomMember[];
  newMember: RoomMember;
}): RoomError | null {
  if (!name || name.length > MAX_NAME_LENGTH) return RoomError.invalidName;
  if (!PLAYER_COLORS.includes(color)) return RoomError.invalidColor;
  if (members.some((member) => member.color === color))
    return RoomError.colorTaken;

  return null;
}
