import { describe, it, expect } from "vitest";
import { MAX_PLAYERS, PLAYER_COLORS } from "@/constants";
import { emptyGame, guest, host, lobbyRoom } from "@fixtures";
import { RoomError, TurnStage, type PlayerConfig } from "@types";
import { joinRoom } from "./joinRoom";

const room = { ...lobbyRoom, members: [host] };
const playerConfig: PlayerConfig = { name: guest.name, color: guest.color };

describe("joinRoom", () => {
  it("adds the player after the existing ones", () => {
    expect(
      joinRoom({
        room,
        playerConfig: { ...playerConfig, name: ` ${guest.name} ` },
        token: guest.token,
      }),
    ).toEqual({ room: { ...room, members: [host, guest] }, error: null });
  });

  it("rejects a color that another player has", () => {
    expect(
      joinRoom({
        room,
        playerConfig: { ...playerConfig, color: host.color },
        token: guest.token,
      }),
    ).toEqual({ room: null, error: RoomError.colorTaken });
  });

  it("rejects an invalid name", () => {
    expect(
      joinRoom({
        room,
        playerConfig: { ...playerConfig, name: "" },
        token: guest.token,
      }),
    ).toEqual({ room: null, error: RoomError.invalidName });
  });

  it("rejects new players when the room is full", () => {
    const fullRoom = {
      ...room,
      members: PLAYER_COLORS.slice(0, MAX_PLAYERS).map((color, i) => ({
        name: `Player ${i + 1}`,
        color,
        token: `token-${i + 1}`,
      })),
    };

    expect(
      joinRoom({
        room: fullRoom,
        playerConfig: { ...playerConfig, color: PLAYER_COLORS[MAX_PLAYERS] },
        token: guest.token,
      }),
    ).toEqual({ room: null, error: RoomError.roomFull });
  });

  it.each([TurnStage.start, TurnStage.end])(
    "rejects new players when the game is in the %s stage",
    (stage) => {
      expect(
        joinRoom({
          room: { ...room, game: { ...emptyGame, stage } },
          playerConfig,
          token: guest.token,
        }),
      ).toEqual({ room: null, error: RoomError.gameStarted });
    },
  );

  it("does not modify the original room", () => {
    const originalRoom = structuredClone(room);

    joinRoom({ room, playerConfig, token: guest.token });

    expect(room).toEqual(originalRoom);
  });
});
