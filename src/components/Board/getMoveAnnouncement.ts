import { findPod } from "@/game/pods";
import { getMessageString } from "@/messages";
import { getCoordinateKey } from "@utils";
import {
  PodState,
  type Coordinate,
  type Direction,
  type GameState,
} from "@types";

function getCellAnnouncement({
  game,
  coordinate,
}: {
  game: GameState;
  coordinate: Coordinate;
}): string | null {
  const coordinateKey = getCoordinateKey(coordinate);

  if (coordinateKey === getCoordinateKey(game.shelterCoordinate))
    return getMessageString("cellShelter");

  if (
    game.items.some(
      (item) => getCoordinateKey(item.coordinate) === coordinateKey,
    )
  )
    return getMessageString("cellItem");

  const pod = findPod({ pods: game.pods, coordinateKey });
  if (!pod) return null;

  return getMessageString(
    pod.state === PodState.active ? "cellActivePod" : "cellPod",
  );
}

export function getMoveAnnouncement({
  game,
  nextCoordinate,
  stepsAfterMove,
  nextDirections,
}: {
  game: GameState;
  nextCoordinate: Coordinate;
  stepsAfterMove: number;
  nextDirections: Direction[];
}): string {
  const cellAnnouncement = getCellAnnouncement({
    game,
    coordinate: nextCoordinate,
  });

  return [
    `Row ${nextCoordinate.y + 1}, column ${nextCoordinate.x + 1}`,
    stepsAfterMove > 0
      ? getMessageString("stepsRemaining", { steps: stepsAfterMove })
      : getMessageString("lastStep"),
    ...(cellAnnouncement ? [cellAnnouncement] : []),
    nextDirections.length > 0
      ? getMessageString("canMove", { directions: nextDirections.join(", ") })
      : getMessageString("noMovesAvailable"),
  ].join(". ");
}
