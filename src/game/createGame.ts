import buildings from "@/data/buildings";
import podConfigs from "@/data/pods";
import { holoItem, potionItem, rockItem } from "@/data/items";
import {
  BOARD_SIZE,
  HOLO_ITEMS_PER_PLAYER,
  INITIAL_HEALTH_POINTS,
  POD_COPIES,
  POTION_ITEMS_PER_PLAYER,
  ROCK_ITEMS_PER_PLAYER,
  SHELTER_COORDINATE,
} from "@/constants";
import {
  getCoordinateKey,
  getRandomBorderCoordinates,
  getRandomCoordinates,
} from "@utils";
import {
  PodState,
  TurnStage,
  type Coordinate,
  type GameState,
  type ItemConfig,
  type PlayerConfig,
} from "@types";

const itemsPerPlayer: { config: ItemConfig; quantity: number }[] = [
  { config: potionItem, quantity: POTION_ITEMS_PER_PLAYER },
  { config: rockItem, quantity: ROCK_ITEMS_PER_PLAYER },
  { config: holoItem, quantity: HOLO_ITEMS_PER_PLAYER },
];

export function createGame({
  playerConfigs,
  random = Math.random,
}: {
  playerConfigs: PlayerConfig[];
  random?: () => number;
}): GameState {
  const occupiedKeys = new Set(
    [
      SHELTER_COORDINATE,
      ...buildings.flatMap(({ coordinates }) => coordinates),
    ].map(getCoordinateKey),
  );
  const occupy = (coordinates: Coordinate[]) =>
    coordinates.forEach((c) => occupiedKeys.add(getCoordinateKey(c)));

  const playerCoordinates = getRandomBorderCoordinates({
    boardSize: BOARD_SIZE,
    totalPlayers: playerConfigs.length,
    occupiedKeys,
    random,
  });
  occupy(playerCoordinates);

  const allPodConfigs = Array.from(
    { length: POD_COPIES },
    () => podConfigs,
  ).flat();
  const podCoordinates = getRandomCoordinates({
    boardSize: BOARD_SIZE,
    totalElements: allPodConfigs.length,
    occupiedKeys,
    random,
  });
  occupy(podCoordinates);

  const allItemConfigs = itemsPerPlayer.flatMap(({ config, quantity }) =>
    Array.from({ length: quantity * playerConfigs.length }, () => config),
  );
  const itemCoordinates = getRandomCoordinates({
    boardSize: BOARD_SIZE,
    totalElements: allItemConfigs.length,
    occupiedKeys,
    random,
  });

  return {
    currentPlayerIndex: 0,
    stage: TurnStage.start,
    winnerId: null,
    boardSize: BOARD_SIZE,
    shelterCoordinate: SHELTER_COORDINATE,
    buildings,
    podsRevealed: false,
    players: playerConfigs.map(({ name, color }, i) => ({
      id: `player-${i + 1}`,
      name,
      color,
      healthPoints: INITIAL_HEALTH_POINTS,
      inventory: [],
      die: 0,
      stepsRemaining: 0,
      coordinate: playerCoordinates[i],
    })),
    pods: allPodConfigs.map((config, i) => ({
      ...config,
      id: `pod-${i + 1}`,
      state: PodState.idle,
      activeTurnsRemaining: 0,
      coordinate: podCoordinates[i],
    })),
    items: allItemConfigs.map((config, i) => ({
      ...config,
      id: `item-${i + 1}`,
      coordinate: itemCoordinates[i],
    })),
  };
}
