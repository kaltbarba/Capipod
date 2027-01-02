import { describe, it, expect } from "vitest";
import { emptyGame, guest, host, lobbyRoom } from "@fixtures";
import { RoomError } from "@types";
import { removeMember } from "./removeMember";

describe("removeMember", () => {
  it("lets the host remove another player", () => {
    expect(
      removeMember({ room: lobbyRoom, token: host.token, color: guest.color }),
    ).toEqual({ room: { ...lobbyRoom, members: [host] }, error: null });
  });

  it.each([guest.token, "unknown-token"])(
    "rejects the request from %s",
    (token) => {
      expect(
        removeMember({ room: lobbyRoom, token, color: guest.color }),
      ).toEqual({ room: null, error: RoomError.notHost });
    },
  );

  it("does not remove the host", () => {
    expect(
      removeMember({ room: lobbyRoom, token: host.token, color: host.color }),
    ).toEqual({ room: null, error: RoomError.hostNotRemovable });
  });

  it("rejects a color that nobody has", () => {
    expect(
      removeMember({ room: lobbyRoom, token: host.token, color: "#FFEB3B" }),
    ).toEqual({ room: null, error: RoomError.memberNotFound });
  });

  it("does not remove anyone once the game has started", () => {
    expect(
      removeMember({
        room: { ...lobbyRoom, game: emptyGame },
        token: host.token,
        color: guest.color,
      }),
    ).toEqual({ room: null, error: RoomError.gameStarted });
  });

  it("does not modify the original room", () => {
    const originalRoom = structuredClone(lobbyRoom);

    removeMember({ room: lobbyRoom, token: host.token, color: guest.color });

    expect(lobbyRoom).toEqual(originalRoom);
  });
});
