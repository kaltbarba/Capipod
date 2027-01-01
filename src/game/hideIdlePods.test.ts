import { describe, it, expect } from "vitest";
import {
  activePod,
  disabledPod,
  emptyGame,
  idlePod,
  player,
  rockItem,
  secondPlayer,
} from "@fixtures";
import { hideIdlePods } from "./hideIdlePods";

const game = {
  ...emptyGame,
  players: [player, secondPlayer],
  pods: [idlePod, activePod, disabledPod],
  items: [rockItem],
};

describe("hideIdlePods", () => {
  it("removes idle pods and keeps the rest of the game", () => {
    expect(hideIdlePods(game)).toEqual({
      ...game,
      pods: [activePod, disabledPod],
    });
  });

  it("keeps idle pods once they are revealed", () => {
    const revealedGame = { ...game, podsRevealed: true };

    expect(hideIdlePods(revealedGame)).toEqual(revealedGame);
  });

  it("does not modify the original game", () => {
    const originalGame = structuredClone(game);

    hideIdlePods(game);

    expect(game).toEqual(originalGame);
  });
});
