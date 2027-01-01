import { describe, it, expect } from "vitest";
import { emptyGame, guest, host, lobbyRoom, logEntry } from "@fixtures";
import { RoomError, TurnStage } from "@types";
import { startRoomGame } from "./startRoomGame";

describe("startRoomGame", () => {
  it("starts a game with the members in order", () => {
    const { room, error } = startRoomGame({
      room: lobbyRoom,
      token: host.token,
    });

    expect(error).toBeNull();
    expect(room?.members).toEqual(lobbyRoom.members);
    expect(room?.game?.stage).toBe(TurnStage.start);
    expect(
      room?.game?.players.map(({ name, color }) => ({ name, color })),
    ).toEqual([
      { name: host.name, color: host.color },
      { name: guest.name, color: guest.color },
    ]);
  });

  it("does not copy the tokens into the game", () => {
    const { room } = startRoomGame({ room: lobbyRoom, token: host.token });
    const gameJson = JSON.stringify(room?.game);

    expect(gameJson).not.toContain(host.token);
    expect(gameJson).not.toContain(guest.token);
  });

  it("restarts a finished game and clears its logs", () => {
    const { room } = startRoomGame({
      room: {
        ...lobbyRoom,
        game: { ...emptyGame, stage: TurnStage.end, winnerId: "player-1" },
        logs: [logEntry],
      },
      token: host.token,
    });

    expect(room?.game?.stage).toBe(TurnStage.start);
    expect(room?.game?.winnerId).toBeNull();
    expect(room?.game?.players).toHaveLength(lobbyRoom.members.length);
    expect(room?.logs).toEqual([]);
  });

  it("only lets the host start", () => {
    expect(startRoomGame({ room: lobbyRoom, token: guest.token })).toEqual({
      room: null,
      error: RoomError.notHost,
    });
  });

  it.each([TurnStage.start, TurnStage.moving])(
    "does not restart a game in the %s stage",
    (stage) => {
      expect(
        startRoomGame({
          room: { ...lobbyRoom, game: { ...emptyGame, stage } },
          token: host.token,
        }),
      ).toEqual({ room: null, error: RoomError.gameStarted });
    },
  );

  it("needs at least two players", () => {
    expect(
      startRoomGame({
        room: { ...lobbyRoom, members: [host] },
        token: host.token,
      }),
    ).toEqual({ room: null, error: RoomError.notEnoughPlayers });
  });
});
