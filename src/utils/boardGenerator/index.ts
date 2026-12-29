import type { Coordinate, CoordinateKey } from "@types";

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

function shuffle<T>({ arr, random }: { arr: T[]; random: () => number }): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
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
  random = Math.random,
}: {
  boardSize: number;
  totalElements: number;
  occupiedKeys: Set<CoordinateKey>;
  random?: () => number;
}): Coordinate[] {
  const all: Coordinate[] = [];
  for (let x = 0; x < boardSize; x++) {
    for (let y = 0; y < boardSize; y++) {
      if (!occupiedKeys.has(`${x},${y}` as CoordinateKey)) {
        all.push({ x, y });
      }
    }
  }
  return shuffle({ arr: all, random }).slice(0, totalElements);
}

export function getRandomBorderCoordinates({
  boardSize,
  totalPlayers,
  occupiedKeys,
  random = Math.random,
}: {
  boardSize: number;
  totalPlayers: number;
  occupiedKeys: Set<CoordinateKey>;
  random?: () => number;
}): Coordinate[] {
  const availableCoordinates = getBorderCoordinates(boardSize).filter(
    (c) => !occupiedKeys.has(`${c.x},${c.y}`),
  );
  return shuffle({ arr: availableCoordinates, random }).slice(0, totalPlayers);
}
