import { describe, it, expect } from "vitest";
import { emptyGame, player } from "@fixtures";
import { TurnStage } from "@types";
import { rollDie } from "./rollDie";

describe("rollDie", () => {
  it("sets die and stepsRemaining and starts the moving stage", () => {
    const { game } = rollDie({ game: { ...emptyGame, players: [player] } });

    const updatedPlayer = game.players[0];
    expect(updatedPlayer.die).toBeGreaterThanOrEqual(1);
    expect(updatedPlayer.die).toBeLessThanOrEqual(6);
    expect(updatedPlayer.stepsRemaining).toBe(updatedPlayer.die);
    expect(game.stage).toBe(TurnStage.moving);
  });

  it.each([
    { roll: "lowest", randomValue: 0, expected: 1 },
    { roll: "highest", randomValue: 0.999, expected: 6 },
  ])("rolls $expected as the $roll value", ({ randomValue, expected }) => {
    const { game, logs } = rollDie({
      game: { ...emptyGame, players: [player] },
      random: () => randomValue,
    });

    expect(game.players[0].die).toBe(expected);
    expect(logs.map(({ message }) => message)).toEqual([
      `${player.name} rolled a ${expected}`,
    ]);
  });

  it.each([TurnStage.moving, TurnStage.end])(
    "does nothing in the %s stage",
    (stage) => {
      const game = {
        ...emptyGame,
        players: [{ ...player, die: 4, stepsRemaining: 2 }],
        stage,
      };

      expect(rollDie({ game })).toEqual({ game, logs: [] });
    },
  );

  it("does nothing without a current player", () => {
    expect(rollDie({ game: emptyGame })).toEqual({ game: emptyGame, logs: [] });
  });

  it("does not modify the original game", () => {
    const game = { ...emptyGame, players: [player] };
    const originalGame = structuredClone(game);

    rollDie({ game });

    expect(game).toEqual(originalGame);
  });
});
