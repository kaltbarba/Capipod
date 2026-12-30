import {
  PodState,
  TurnStage,
  type GameActionResult,
  type GameState,
  type Player,
  type Pod,
} from "@types";
import { getCurrentPlayer, replacePlayer } from "./players";
import { canFinishTurn } from "./turnChecks";

function getNextPlayerIndex({
  players,
  currentPlayerIndex,
}: GameState): number {
  for (let offset = 1; offset <= players.length; offset++) {
    const index = (currentPlayerIndex + offset) % players.length;
    if (players[index].healthPoints > 0) return index;
  }
  return currentPlayerIndex;
}

function tickPods(pods: Pod[]): Pod[] {
  return pods.map((pod) => {
    if (pod.state !== PodState.active) return pod;
    const activeTurnsRemaining = pod.activeTurnsRemaining - 1;
    return {
      ...pod,
      activeTurnsRemaining,
      state: activeTurnsRemaining <= 0 ? PodState.disabled : PodState.active,
    };
  });
}

export function finishTurn(game: GameState): GameActionResult {
  const player = getCurrentPlayer(game);
  if (!player || !canFinishTurn(game)) return { game, logs: [] };

  const updatedPlayer: Player = { ...player, die: 0, stepsRemaining: 0 };

  return {
    game: {
      ...game,
      stage: TurnStage.start,
      pods: tickPods(game.pods),
      players: replacePlayer({ players: game.players, updatedPlayer }),
      currentPlayerIndex: getNextPlayerIndex(game),
    },
    logs: [],
  };
}
