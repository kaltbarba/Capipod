import { describe, it, expect } from "vitest";
import { Direction } from "@types";
import { activePod, building, idlePod } from "@fixtures";
import {
  getCoordinateKey,
  getNextCoordinate,
  getWalkableDirections,
  isBuildingAt,
  isCellWalkable,
  mapBuildingsByCoordinate,
  mapByCoordinate,
} from ".";

describe("index", () => {
  it("getCoordinateKey", () => {
    const coordinateKey = getCoordinateKey({ x: 25, y: 7 });
    expect(coordinateKey).toBe("25,7");
  });

  it("getNextCoordinate", () => {
    expect(getNextCoordinate({ coordinate: { x: 25, y: 7 }, direction: Direction.up, steps: 2 })).toStrictEqual({
      x: 25,
      y: 5,
    });
    expect(getNextCoordinate({ coordinate: { x: 25, y: 7 }, direction: Direction.down, steps: 1 })).toStrictEqual({
      x: 25,
      y: 8,
    });
    expect(getNextCoordinate({ coordinate: { x: 25, y: 7 }, direction: Direction.right, steps: 2 })).toStrictEqual({
      x: 27,
      y: 7,
    });
    expect(getNextCoordinate({ coordinate: { x: 25, y: 7 }, direction: Direction.left, steps: 1 })).toStrictEqual({
      x: 24,
      y: 7,
    });
  });

  it("mapByCoordinate finds each element by its cell", () => {
    const podsMap = mapByCoordinate([idlePod, activePod]);

    expect(podsMap.size).toBe(2);
    expect(podsMap.get(getCoordinateKey(idlePod.coordinate))).toBe(idlePod);
    expect(podsMap.get(getCoordinateKey(activePod.coordinate))).toBe(activePod);
    expect(podsMap.has("0,0")).toBe(false);
  });

  it("mapBuildingsByCoordinate finds a building by each of its cells", () => {
    const buildingsMap = mapBuildingsByCoordinate([building]);

    expect(buildingsMap.size).toBe(building.coordinates.length);
    building.coordinates.forEach((coordinate) =>
      expect(buildingsMap.get(getCoordinateKey(coordinate))).toBe(building),
    );
  });

  it.each([
    { cell: "the first cell of a building", coordinate: { x: 5, y: 5 }, expected: true },
    { cell: "the last cell of a building", coordinate: { x: 5, y: 6 }, expected: true },
    { cell: "a cell next to a building", coordinate: { x: 6, y: 5 }, expected: false },
  ])("isBuildingAt returns $expected for $cell", ({ coordinate, expected }) => {
    expect(isBuildingAt({ buildings: [building], coordinate })).toBe(expected);
  });

  it("getWalkableDirections skips buildings and the edges of the board", () => {
    const boardSize = 7;
    const buildings = [building];

    expect(
      getWalkableDirections({ coordinate: { x: 2, y: 2 }, boardSize, buildings }),
    ).toEqual([Direction.up, Direction.down, Direction.left, Direction.right]);
    expect(
      getWalkableDirections({ coordinate: { x: 0, y: 0 }, boardSize, buildings }),
    ).toEqual([Direction.down, Direction.right]);
    expect(
      getWalkableDirections({ coordinate: { x: 4, y: 5 }, boardSize, buildings }),
    ).toEqual([Direction.up, Direction.down, Direction.left]);
  });

  it.each([
    { cell: "a free cell", coordinate: { x: 1, y: 1 }, expected: true },
    { cell: "the first cell", coordinate: { x: 0, y: 0 }, expected: true },
    { cell: "the last cell", coordinate: { x: 6, y: 6 }, expected: true },
    { cell: "past the left edge", coordinate: { x: -1, y: 0 }, expected: false },
    { cell: "past the top edge", coordinate: { x: 0, y: -1 }, expected: false },
    { cell: "past the right edge", coordinate: { x: 7, y: 0 }, expected: false },
    { cell: "past the bottom edge", coordinate: { x: 0, y: 7 }, expected: false },
    { cell: "a building", coordinate: { x: 5, y: 5 }, expected: false },
  ])("isCellWalkable returns $expected for $cell", ({ coordinate, expected }) => {
    expect(isCellWalkable({ coordinate, boardSize: 7, buildings: [building] })).toBe(
      expected,
    );
  });
});
