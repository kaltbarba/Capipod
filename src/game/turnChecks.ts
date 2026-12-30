import { TurnStage, type GameState } from "@types";
import { getCurrentPlayer } from "./players";

export function canRollDie({ stage }: GameState): boolean {
  return stage === TurnStage.start;
}

export function canFinishTurn(game: GameState): boolean {
  return (
    game.stage === TurnStage.moving &&
    getCurrentPlayer(game)?.stepsRemaining === 0
  );
}
