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
import { getPlayerView } from "./getPlayerView";

const game = {
  ...emptyGame,
  players: [player, secondPlayer],
  pods: [idlePod, activePod, disabledPod],
  items: [rockItem],
};

describe("getPlayerView", () => {
  it("removes idle pods and keeps the rest of the game", () => {
    expect(getPlayerView(game)).toEqual({
      ...game,
      pods: [activePod, disabledPod],
    });
  });

  it("keeps idle pods once they are revealed", () => {
    const revealedGame = { ...game, podsRevealed: true };

    expect(getPlayerView(revealedGame)).toEqual(revealedGame);
  });

  it("does not modify the original game", () => {
    const originalGame = structuredClone(game);

    getPlayerView(game);

    expect(game).toEqual(originalGame);
  });
});
