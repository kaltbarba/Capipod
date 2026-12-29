import type { KeyboardEvent } from "react";

import { getCurrentPlayer } from "@/game/players";
import { getMessageString } from "@/messages";
import { useGameStore } from "@store";
import { getNextCoordinate, getWalkableDirections } from "@utils";
import { Direction, TurnStage } from "@types";

import { getMoveAnnouncement } from "./getMoveAnnouncement";
import { useAnnouncement } from "./useAnnouncement";

const directionsByKey: Partial<Record<string, Direction>> = {
  ArrowUp: Direction.up,
  ArrowDown: Direction.down,
  ArrowLeft: Direction.left,
  ArrowRight: Direction.right,
};

export function useBoardMovement(boardSize: number) {
  const { game, selectedItem, movePlayer } = useGameStore();
  const { announcement, announce } = useAnnouncement();
  const { buildings, stage } = game;

  const currentPlayer = getCurrentPlayer(game);
  const canMove =
    stage === TurnStage.moving &&
    (currentPlayer?.stepsRemaining ?? 0) > 0 &&
    !selectedItem;
  const directions =
    currentPlayer && canMove
      ? getWalkableDirections({
          coordinate: currentPlayer.coordinate,
          boardSize,
          buildings,
        })
      : [];

  const move = (direction: Direction) => {
    if (!currentPlayer || !canMove) return;

    if (!directions.includes(direction)) {
      announce(getMessageString("moveBlocked"));
      return;
    }

    const nextCoordinate = getNextCoordinate({
      coordinate: currentPlayer.coordinate,
      direction,
    });
    announce(
      getMoveAnnouncement({
        game,
        nextCoordinate,
        stepsAfterMove: currentPlayer.stepsRemaining - 1,
        nextDirections: getWalkableDirections({
          coordinate: nextCoordinate,
          boardSize,
          buildings,
        }),
      }),
    );
    movePlayer(direction);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const direction = directionsByKey[event.key];
    if (!direction) return;
    event.preventDefault();
    move(direction);
  };

  return { announcement, directions, move, handleKeyDown };
}
