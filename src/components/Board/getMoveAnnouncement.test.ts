import { describe, it, expect } from "vitest";
import { activePod, emptyGame, idlePod, potionItem } from "@fixtures";
import { Direction } from "@types";
import { getMoveAnnouncement } from "./getMoveAnnouncement";

const nextCoordinate = { x: 2, y: 1 };

const move = {
  game: emptyGame,
  nextCoordinate,
  stepsAfterMove: 3,
  nextDirections: [Direction.up, Direction.left],
};

describe("getMoveAnnouncement", () => {
  it("describes the position, the steps and where to move next", () => {
    expect(getMoveAnnouncement(move)).toBe(
      "Row 2, column 3. 3 steps remaining. Can move: up, left",
    );
  });

  it("announces the last step", () => {
    expect(getMoveAnnouncement({ ...move, stepsAfterMove: 0 })).toBe(
      "Row 2, column 3. Last step. Can move: up, left",
    );
  });

  it("announces when there is nowhere to move", () => {
    expect(getMoveAnnouncement({ ...move, nextDirections: [] })).toBe(
      "Row 2, column 3. 3 steps remaining. No moves available",
    );
  });

  it.each([
    {
      cell: "Shelter",
      game: { ...emptyGame, shelterCoordinate: nextCoordinate },
    },
    {
      cell: "Item",
      game: {
        ...emptyGame,
        items: [{ ...potionItem, coordinate: nextCoordinate }],
      },
    },
    {
      cell: "Active pod",
      game: {
        ...emptyGame,
        pods: [{ ...activePod, coordinate: nextCoordinate }],
      },
    },
    {
      cell: "Pod",
      game: {
        ...emptyGame,
        pods: [{ ...idlePod, coordinate: nextCoordinate }],
      },
    },
  ])("announces $cell in the next cell", ({ cell, game }) => {
    expect(getMoveAnnouncement({ ...move, game })).toBe(
      `Row 2, column 3. 3 steps remaining. ${cell}. Can move: up, left`,
    );
  });
});
