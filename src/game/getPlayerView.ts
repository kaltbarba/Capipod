import type { GameState } from "@types";
import { isPodVisible } from "./pods";

export function getPlayerView(game: GameState): GameState {
  const { pods, podsRevealed } = game;

  return {
    ...game,
    pods: pods.filter((pod) => isPodVisible({ pod, podsRevealed })),
  };
}
