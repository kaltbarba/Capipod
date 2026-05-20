import { describe, it, expect } from "vitest";
import { getRandomBorderCoordinates, getRandomCoordinates } from ".";
import { getCoordinateKey } from "..";
import type { CoordinateKey } from "../../types";

describe("getRandomBorderCoordinates", () => {
  it("returns totalPlayers number of coordinates", () => {
    const borderCoordinates = getRandomBorderCoordinates({
      boardSize: 10,
      totalPlayers: 3,
      occupiedKeys: new Set(),
    });

    expect(borderCoordinates).toHaveLength(3);
  });

  it("only returns border coordinates", () => {
    const boardSize = 10;
    const borderCoordinates = getRandomBorderCoordinates({
      boardSize,
      totalPlayers: 20,
      occupiedKeys: new Set(),
    });

    borderCoordinates.forEach(({ x, y }) => {
      const isBorder =
        x === 0 || x === boardSize - 1 || y === 0 || y === boardSize - 1;
      expect(isBorder).toBe(true);
    });
  });

  it("returns no duplicate coordinates", () => {
    const borderCoordinates = getRandomBorderCoordinates({
      boardSize: 10,
      totalPlayers: 20,
      occupiedKeys: new Set(),
    });

    const keys = borderCoordinates.map(getCoordinateKey);
    const unique = new Set(keys);
    expect(unique.size).toBe(borderCoordinates.length);
  });

  it("excludes occupied coordinates", () => {
    const occupiedKeys = new Set<CoordinateKey>(["0,0", "1,0", "2,0"]);

    const borderCoordinates = getRandomBorderCoordinates({
      boardSize: 10,
      totalPlayers: 10,
      occupiedKeys,
    });

    borderCoordinates.forEach((coordinate) => {
      expect(occupiedKeys.has(getCoordinateKey(coordinate))).toBe(false);
    });
  });

  it("returns fewer coordinates than requested when not enough border cells are available", () => {
    const boardSize = 4;
    const totalBorderCells = 12;
    const occupiedKeys = new Set<CoordinateKey>([
      "0,0",
      "1,0",
      "2,0",
      "3,0",
    ] as CoordinateKey[]);

    const borderCoordinates = getRandomBorderCoordinates({
      boardSize,
      totalPlayers: totalBorderCells,
      occupiedKeys,
    });

    expect(borderCoordinates.length).toBeLessThan(totalBorderCells);
  });

  it("returns coordinates within grid bounds", () => {
    const boardSize = 10;
    const borderCoordinates = getRandomBorderCoordinates({
      boardSize,
      totalPlayers: 10,
      occupiedKeys: new Set(),
    });

    borderCoordinates.forEach(({ x, y }) => {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(boardSize);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThan(boardSize);
    });
  });

  it("returns an empty array when all border cells are occupied", () => {
    const boardSize = 3;
    const allBorderKeys = new Set<CoordinateKey>([
      "0,0",
      "1,0",
      "2,0",
      "0,1",
      "2,1",
      "0,2",
      "1,2",
      "2,2",
    ] as CoordinateKey[]);

    const result = getRandomBorderCoordinates({
      boardSize,
      totalPlayers: 2,
      occupiedKeys: allBorderKeys,
    });

    expect(result).toHaveLength(0);
  });
});

describe("getRandomCoordinates", () => {
  it("returns totalElements number of coordinates", () => {
    const result = getRandomCoordinates({
      boardSize: 5,
      totalElements: 6,
      occupiedKeys: new Set(),
    });

    expect(result).toHaveLength(6);
  });

  it("returns no duplicate coordinates", () => {
    const result = getRandomCoordinates({
      boardSize: 5,
      totalElements: 20,
      occupiedKeys: new Set(),
    });

    const keys = result.map(getCoordinateKey);
    expect(new Set(keys).size).toBe(result.length);
  });

  it("excludes occupied coordinates", () => {
    const occupiedKeys = new Set<CoordinateKey>(["2,2", "3,3", "4,4"]);

    const result = getRandomCoordinates({
      boardSize: 5,
      totalElements: 10,
      occupiedKeys,
    });

    result.forEach((coordinate) => {
      expect(occupiedKeys.has(getCoordinateKey(coordinate))).toBe(false);
    });
  });

  it("returns coordinates within grid bounds", () => {
    const boardSize = 5;
    const result = getRandomCoordinates({
      boardSize,
      totalElements: 10,
      occupiedKeys: new Set(),
    });

    result.forEach(({ x, y }) => {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(boardSize);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThan(boardSize);
    });
  });

  it("can return inner (non-border) coordinates", () => {
    const boardSize = 5;
    const result = getRandomCoordinates({
      boardSize,
      totalElements: 25,
      occupiedKeys: new Set(),
    });

    const hasInner = result.some(
      ({ x, y }) => x > 0 && x < boardSize - 1 && y > 0 && y < boardSize - 1,
    );
    expect(hasInner).toBe(true);
  });

  it("returns fewer than requested when not enough cells are available", () => {
    const boardSize = 3;
    const occupiedKeys = new Set<CoordinateKey>([
      "0,0", "1,0", "2,0",
      "0,1", "1,1", "2,1",
      "0,2",
    ] as CoordinateKey[]);

    const result = getRandomCoordinates({
      boardSize,
      totalElements: 9,
      occupiedKeys,
    });

    expect(result.length).toBeLessThan(9);
  });

  it("returns an empty array when all cells are occupied", () => {
    const boardSize = 2;
    const allKeys = new Set<CoordinateKey>(["0,0", "1,0", "0,1", "1,1"] as CoordinateKey[]);

    const result = getRandomCoordinates({
      boardSize,
      totalElements: 3,
      occupiedKeys: allKeys,
    });

    expect(result).toHaveLength(0);
  });
});
