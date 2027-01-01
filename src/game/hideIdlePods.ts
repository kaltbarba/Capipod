import { PodState, type GameState } from "@types";

export function hideIdlePods(game: GameState): GameState {
  const { pods, podsRevealed } = game;

  return {
    ...game,
    pods: pods.filter(({ state }) => podsRevealed || state !== PodState.idle),
  };
}
