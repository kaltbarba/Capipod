import { DIE_SIDES } from "@/constants";
import { logEntry } from "@utils";
import {
  TurnStage,
  type GameActionResult,
  type GameState,
  type Player,
} from "@types";
import { getCurrentPlayer, replacePlayer } from "./players";
import { canRollDie } from "./turnChecks";

export function rollDie({
  game,
  random = Math.random,
}: {
  game: GameState;
  random?: () => number;
}): GameActionResult {
  const player = getCurrentPlayer(game);
  if (!player || !canRollDie(game)) return { game, logs: [] };

  const die = Math.floor(random() * DIE_SIDES) + 1;
  const updatedPlayer: Player = { ...player, die, stepsRemaining: die };

  return {
    game: {
      ...game,
      stage: TurnStage.moving,
      players: replacePlayer({ players: game.players, updatedPlayer }),
    },
    logs: [
      logEntry.playerRolledDie({ playerName: player.name, dieValue: die }),
    ],
  };
}
