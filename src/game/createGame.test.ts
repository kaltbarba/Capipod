import { describe, it, expect } from "vitest";
import buildings from "@/data/buildings";
import podConfigs from "@/data/pods";
import {
  BOARD_SIZE,
  HOLO_ITEMS_PER_PLAYER,
  INITIAL_HEALTH_POINTS,
  PLAYER_COLORS,
  POD_COPIES,
  POTION_ITEMS_PER_PLAYER,
  ROCK_ITEMS_PER_PLAYER,
  SHELTER_COORDINATE,
} from "@/constants";
import { getCoordinateKey } from "@utils";
import { ItemCategory, PodState, TurnStage } from "@types";
import { createGame } from "./createGame";

const MULTIPLIER = 16807;
const MODULUS = 2147483647;

function createSeededRandom(seed: number) {
  let previousValue = seed;
  return () => {
    previousValue = (previousValue * MULTIPLIER) % MODULUS;
    return previousValue / MODULUS;
  };
}

function createTestGame({
  totalPlayers = 2,
  seed = 1,
}: { totalPlayers?: number; seed?: number } = {}) {
  return createGame({
    playerConfigs: Array.from({ length: totalPlayers }, (_, i) => ({
      name: `Player ${i + 1}`,
      color: PLAYER_COLORS[i],
    })),
    random: createSeededRandom(seed),
  });
}

describe("createGame", () => {
  it("creates the same game from the same random source", () => {
    expect(createTestGame({ seed: 1 })).toEqual(createTestGame({ seed: 1 }));
    expect(createTestGame({ seed: 1 })).not.toEqual(
      createTestGame({ seed: 2 }),
    );
  });

  it("starts on the first turn with hidden pods and no winner", () => {
    expect(createTestGame()).toMatchObject({
      currentPlayerIndex: 0,
      stage: TurnStage.start,
      winnerId: null,
      podsRevealed: false,
      boardSize: BOARD_SIZE,
      shelterCoordinate: SHELTER_COORDINATE,
      buildings,
    });
  });

  it("never places two things on the same cell", () => {
    const { players, pods, items } = createTestGame({ totalPlayers: 4 });

    const placedKeys = [...players, ...pods, ...items].map(({ coordinate }) =>
      getCoordinateKey(coordinate),
    );
    const blockedKeys = [
      SHELTER_COORDINATE,
      ...buildings.flatMap(({ coordinates }) => coordinates),
    ].map(getCoordinateKey);

    expect(new Set(placedKeys).size).toBe(placedKeys.length);
    expect(placedKeys.filter((key) => blockedKeys.includes(key))).toEqual([]);
  });

  it("starts players on the border with full health and no items", () => {
    const { players } = createTestGame({ totalPlayers: 4 });

    expect(players.map(({ id }) => id)).toEqual([
      "player-1",
      "player-2",
      "player-3",
      "player-4",
    ]);
    players.forEach(({ coordinate: { x, y }, healthPoints, inventory }) => {
      const lastCell = BOARD_SIZE - 1;
      expect(x === 0 || y === 0 || x === lastCell || y === lastCell).toBe(true);
      expect(healthPoints).toBe(INITIAL_HEALTH_POINTS);
      expect(inventory).toEqual([]);
    });
  });

  it.each([2, 4])("creates pods and items for %i players", (totalPlayers) => {
    const { players, pods, items } = createTestGame({ totalPlayers });
    const countItems = (category: ItemCategory) =>
      items.filter((item) => item.category === category).length;

    expect(players).toHaveLength(totalPlayers);
    expect(pods).toHaveLength(podConfigs.length * POD_COPIES);
    expect(pods.every(({ state }) => state === PodState.idle)).toBe(true);
    expect(countItems(ItemCategory.potion)).toBe(
      POTION_ITEMS_PER_PLAYER * totalPlayers,
    );
    expect(countItems(ItemCategory.rock)).toBe(
      ROCK_ITEMS_PER_PLAYER * totalPlayers,
    );
    expect(countItems(ItemCategory.holo)).toBe(
      HOLO_ITEMS_PER_PLAYER * totalPlayers,
    );
  });
});
