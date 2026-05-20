import type { Coordinate, CoordinateKey } from "../../types";

function getBorderCoordinates(boardSize: number): Coordinate[] {
  const coordiantes: Coordinate[] = [];
  for (let x = 0; x < boardSize; x++) {
    coordiantes.push({ x, y: 0 });
    coordiantes.push({ x, y: boardSize - 1 });
  }
  for (let y = 1; y < boardSize - 1; y++) {
    coordiantes.push({ x: 0, y });
    coordiantes.push({ x: boardSize - 1, y });
  }
  return coordiantes;
}

function shuffle<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

export function getRandomCoordinates({
  boardSize,
  totalElements,
  occupiedKeys,
}: {
  boardSize: number;
  totalElements: number;
  occupiedKeys: Set<CoordinateKey>;
}): Coordinate[] {
  const all: Coordinate[] = [];
  for (let x = 0; x < boardSize; x++) {
    for (let y = 0; y < boardSize; y++) {
      if (!occupiedKeys.has(`${x},${y}` as CoordinateKey)) {
        all.push({ x, y });
      }
    }
  }
  return shuffle(all).slice(0, totalElements);
}

export function getRandomBorderCoordinates({
  boardSize,
  totalPlayers,
  occupiedKeys,
}: {
  boardSize: number;
  totalPlayers: number;
  occupiedKeys: Set<CoordinateKey>;
}): Coordinate[] {
  const availableCoordinates = getBorderCoordinates(boardSize).filter(
    (c) => !occupiedKeys.has(`${c.x},${c.y}`),
  );
  return shuffle(availableCoordinates).slice(0, totalPlayers);
}
