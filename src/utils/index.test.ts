import { describe, it, expect } from "vitest";
import { Direction } from "@types";
import { getCoordinateKey, getNextCoordinate } from ".";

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
});
