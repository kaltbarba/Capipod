import { describe, it, expect } from "vitest";
import {
  activePod,
  emptyGame,
  idlePod,
  player,
  secondPlayer,
} from "@fixtures";
import { PodState, TurnStage, type GameState } from "@types";
import { finishTurn } from "./finishTurn";

const movingGame = { ...emptyGame, stage: TurnStage.moving };

describe("finishTurn", () => {
  it("resets the die and advances to next player", () => {
    const { game, logs } = finishTurn({
      ...movingGame,
      players: [{ ...player, die: 4 }, secondPlayer],
    });

    expect(game.players[0].stepsRemaining).toBe(0);
    expect(game.players[0].die).toBe(0);
    expect(game.currentPlayerIndex).toBe(1);
    expect(game.stage).toBe(TurnStage.start);
    expect(logs).toEqual([]);
  });

  it("moves to the second player and back to the first one", () => {
    const secondTurn = finishTurn({
      ...movingGame,
      players: [player, secondPlayer],
    }).game;
    expect(secondTurn.currentPlayerIndex).toBe(1);

    const thirdTurn = finishTurn({
      ...secondTurn,
      stage: TurnStage.moving,
    }).game;
    expect(thirdTurn.currentPlayerIndex).toBe(0);
  });

  it("skips eliminated players", () => {
    const eliminatedPlayer = { ...secondPlayer, healthPoints: 0 };
    const thirdPlayer = { ...player, id: "player-3" };
    const { game } = finishTurn({
      ...movingGame,
      players: [player, eliminatedPlayer, thirdPlayer],
    });

    expect(game.currentPlayerIndex).toBe(2);
  });

  it("keeps the current player when everyone is eliminated", () => {
    const { game } = finishTurn({
      ...movingGame,
      players: [{ ...player, healthPoints: 0 }],
    });

    expect(game.currentPlayerIndex).toBe(0);
  });

  it("does not damage a player standing on an active pod", () => {
    const { game } = finishTurn({
      ...movingGame,
      players: [{ ...player, coordinate: activePod.coordinate }],
      pods: [activePod],
    });

    expect(game.pods[0].activeTurnsRemaining).toBe(
      activePod.activeTurnsRemaining - 1,
    );
    expect(game.players[0].healthPoints).toBe(player.healthPoints);
  });

  it("counts active pods down until they are disabled", () => {
    const finishNextTurn = (game: GameState) =>
      finishTurn({ ...game, stage: TurnStage.moving }).game;
    let game: GameState = {
      ...movingGame,
      players: [player],
      pods: [idlePod, activePod],
    };
    expect(game.pods[1].activeTurnsRemaining).toBe(3);

    game = finishNextTurn(game);
    game = finishNextTurn(game);
    expect(game.pods[1].activeTurnsRemaining).toBe(1);

    game = finishNextTurn(game);
    expect(game.pods[1].activeTurnsRemaining).toBe(0);
    expect(game.pods[1].state).toBe(PodState.disabled);
    expect(game.pods[0]).toEqual(idlePod);
  });

  it.each([
    {
      reason: "before rolling the die",
      stage: TurnStage.start,
      stepsRemaining: 0,
    },
    { reason: "with steps left", stage: TurnStage.moving, stepsRemaining: 2 },
    {
      reason: "when the game has ended",
      stage: TurnStage.end,
      stepsRemaining: 0,
    },
  ])("does nothing $reason", ({ stage, stepsRemaining }) => {
    const game = {
      ...emptyGame,
      players: [{ ...player, stepsRemaining }, secondPlayer],
      pods: [activePod],
      stage,
    };

    expect(finishTurn(game)).toEqual({ game, logs: [] });
  });

  it("does nothing without a current player", () => {
    expect(finishTurn(movingGame)).toEqual({ game: movingGame, logs: [] });
  });

  it("does not modify the original game", () => {
    const game = {
      ...movingGame,
      players: [{ ...player, die: 4 }, secondPlayer],
      pods: [activePod],
    };
    const originalGame = structuredClone(game);

    finishTurn(game);

    expect(game).toEqual(originalGame);
  });
});
