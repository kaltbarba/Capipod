import {
  RoomError,
  type Room,
  type RoomMember,
  type RoomResult,
} from "@types";

export function removeMember({
  room,
  token,
  color,
}: {
  room: Room;
  token: RoomMember["token"];
  color: RoomMember["color"];
}): RoomResult {
  const { game, hostToken, members } = room;
  if (token !== hostToken) return { room: null, error: RoomError.notHost };
  if (game) return { room: null, error: RoomError.gameStarted };

  const removedMember = members.find((member) => member.color === color);
  if (!removedMember) return { room: null, error: RoomError.memberNotFound };
  if (removedMember.token === hostToken)
    return { room: null, error: RoomError.hostNotRemovable };

  return {
    room: {
      ...room,
      members: members.filter((member) => member !== removedMember),
    },
    error: null,
  };
}
