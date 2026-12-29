import type { Building, Coordinate, CoordinateKey } from "@types";
import { Direction } from "@types";

export * as logEntry from "./logEntry";
export {
  getRandomBorderCoordinates,
  getRandomCoordinates,
} from "./boardGenerator";

export const getNextCoordinate = ({
  coordinate,
  direction,
  steps = 1,
}: {
  coordinate: Coordinate;
  direction: Direction;
  steps?: number;
}): Coordinate => {
  return {
    [Direction.up]: { x: coordinate.x, y: coordinate.y - 1 * steps },
    [Direction.down]: { x: coordinate.x, y: coordinate.y + 1 * steps },
    [Direction.left]: { x: coordinate.x - 1 * steps, y: coordinate.y },
    [Direction.right]: { x: coordinate.x + 1 * steps, y: coordinate.y },
  }[direction];
};

export const getCoordinateKey = (coordinate: Coordinate): CoordinateKey =>
  `${coordinate.x},${coordinate.y}`;

export const mapByCoordinate = <T extends { coordinate: Coordinate }>(
  elements: T[],
): Map<CoordinateKey, T> =>
  new Map(
    elements.map((element) => [getCoordinateKey(element.coordinate), element]),
  );

export const mapBuildingsByCoordinate = (
  buildings: Building[],
): Map<CoordinateKey, Building> =>
  new Map(
    buildings.flatMap((building) =>
      building.coordinates.map(
        (coordinate) => [getCoordinateKey(coordinate), building] as const,
      ),
    ),
  );

export const isCellWalkable = ({
  coordinate,
  boardSize,
  buildingsMap,
}: {
  coordinate: Coordinate;
  boardSize: number;
  buildingsMap: ReadonlyMap<CoordinateKey, Building>;
}): boolean =>
  coordinate.x >= 0 &&
  coordinate.y >= 0 &&
  coordinate.x < boardSize &&
  coordinate.y < boardSize &&
  !buildingsMap.has(getCoordinateKey(coordinate));

export const getThrowableCoordinateKeys = ({
  origin,
  range,
  buildingsMap,
}: {
  origin: Coordinate;
  range: number;
  buildingsMap: ReadonlyMap<CoordinateKey, Building>;
}): Set<CoordinateKey> => {
  const throwableKeys = new Set<CoordinateKey>();

  for (const direction of Object.values(Direction)) {
    for (let steps = 1; steps <= range; steps++) {
      const key = getCoordinateKey(
        getNextCoordinate({ coordinate: origin, direction, steps }),
      );
      if (buildingsMap.has(key)) break;
      throwableKeys.add(key);
    }
  }

  return throwableKeys;
};
