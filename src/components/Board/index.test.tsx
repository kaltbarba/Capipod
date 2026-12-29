import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, fireEvent } from "@testing-library/react";
import { renderWithProviders } from "@test";
import Board from ".";
import { useBoardStore, usePlayersStore, useGameStore } from "@store";
import {
  player,
  idlePod,
  activePod,
  disabledPod,
  rockItem,
  building,
} from "@fixtures";
import { getCoordinateKey } from "@utils";
import { PodState, TurnStage } from "@types";

const BOARD_SIZE = 7;

function renderBoard() {
  return renderWithProviders(<Board size={BOARD_SIZE} className="" />);
}

describe("<Board />", () => {
  describe("Board rendering", () => {
    it("renders the correct number of cells", () => {
      const { container } = renderBoard();

      expect(container.querySelectorAll(".board-cell")).toHaveLength(
        BOARD_SIZE * BOARD_SIZE,
      );
    });

    it("renders building class on building coordinates", () => {
      useBoardStore.getState().setBuildings([building]);

      const { container } = renderBoard();

      expect(container.querySelector(".building")).toBeInTheDocument();
    });

    it("renders shelter icon at shelter coordinate", () => {
      const shelterCoordinate = { x: 4, y: 4 };
      useBoardStore
        .getState()
        .setShelterCoordinate({ coordinate: shelterCoordinate });

      const { container } = renderBoard();

      const shelterCellIndex = shelterCoordinate.y * BOARD_SIZE + shelterCoordinate.x;
      const boardCells = container.querySelectorAll(".board-cell");
      expect(boardCells[shelterCellIndex].querySelector("svg")).toBeInTheDocument();
    });
  });

  describe("pods", () => {
    it("does not apply pod class to idle pod when pods are not revealed", () => {
      useBoardStore.getState().setPods([idlePod]);

      const { container } = renderBoard();

      expect(container.querySelector(".idle")).not.toBeInTheDocument();
    });

    it("applies idle class to idle pod when pods are revealed", () => {
      useBoardStore.getState().setPods([idlePod]);
      useGameStore.setState({ podsRevealed: true });

      const { container } = renderBoard();

      expect(container.querySelector(".idle")).toBeInTheDocument();
    });

    it("applies active class to active pod", () => {
      useBoardStore.getState().setPods([activePod]);

      const { container } = renderBoard();

      expect(container.querySelector(".active")).toBeInTheDocument();
    });

    it("applies disabled class to disabled pod regardless of podsRevealed", () => {
      useBoardStore.getState().setPods([disabledPod]);

      const { container } = renderBoard();

      expect(container.querySelector(".disabled")).toBeInTheDocument();
    });
  });

  describe("player rendering", () => {
    it("renders player icon, current-player class, and background color at player cell", () => {
      usePlayersStore.getState().setPlayers([player]);

      const { container } = renderBoard();

      const playerCellIndex = player.coordinate.y * BOARD_SIZE + player.coordinate.x;
      const boardCell = container.querySelectorAll(".board-cell")[playerCellIndex] as HTMLElement;
      expect(boardCell.querySelector("svg")).toBeInTheDocument();
      expect(boardCell).toHaveClass("current-player");
      expect(boardCell.style.backgroundColor).not.toBe("");
    });
  });

  describe("item rendering", () => {
    it("renders item icon at item coordinate", () => {
      useBoardStore.getState().setItems([rockItem]);

      const { container } = renderBoard();

      const itemCellIndex = rockItem.coordinate.y * BOARD_SIZE + rockItem.coordinate.x;
      const boardCells = container.querySelectorAll(".board-cell");
      expect(boardCells[itemCellIndex].querySelector("svg")).toBeInTheDocument();
    });
  });

  describe("arrow buttons", () => {
    it("shows movement arrows when stage is moving with steps remaining", () => {
      usePlayersStore.getState().setPlayers([{ ...player, stepsRemaining: 3 }]);
      useGameStore.setState({ stage: TurnStage.moving });

      const { container } = renderBoard();

      expect(container.querySelector(".move-arrow")).toBeInTheDocument();
    });

    it("does not show movement arrows when stage is not moving", () => {
      usePlayersStore.getState().setPlayers([{ ...player, stepsRemaining: 3 }]);

      const { container } = renderBoard();

      expect(container.querySelector(".move-arrow")).not.toBeInTheDocument();
    });

    it("does not show movement arrows when an item is selected", () => {
      usePlayersStore
        .getState()
        .setPlayers([{ ...player, stepsRemaining: 3, inventory: [rockItem] }]);
      useGameStore.setState({ stage: TurnStage.moving });
      usePlayersStore.getState().setSelectedItem(rockItem);

      const { container } = renderBoard();

      expect(container.querySelector(".move-arrow")).not.toBeInTheDocument();
    });

    it("clicking arrow button moves the player", () => {
      usePlayersStore.getState().setPlayers([{ ...player, coordinate: { x: 0, y: 0 }, stepsRemaining: 3 }]);
      useGameStore.setState({ stage: TurnStage.moving });

      const { container } = renderBoard();

      fireEvent.click(container.querySelector('[aria-label="Move down"]')!);

      expect(usePlayersStore.getState().players[0].coordinate.y).toBe(1);
    });

    it("does not render arrow for out-of-bounds direction", () => {
      usePlayersStore
        .getState()
        .setPlayers([
          { ...player, coordinate: { x: 0, y: 0 }, stepsRemaining: 3 },
        ]);
      useGameStore.setState({ stage: TurnStage.moving });

      const { container } = renderBoard();

      expect(
        container.querySelector('[aria-label="Move up"]'),
      ).not.toBeInTheDocument();
      expect(
        container.querySelector('[aria-label="Move left"]'),
      ).not.toBeInTheDocument();
      expect(
        container.querySelector('[aria-label="Move down"]'),
      ).toBeInTheDocument();
      expect(
        container.querySelector('[aria-label="Move right"]'),
      ).toBeInTheDocument();
    });
  });

  describe("keyboard movement", () => {
    it("does not move player when an item is selected", () => {
      usePlayersStore.getState().setPlayers([{ ...player, stepsRemaining: 3, inventory: [rockItem] }]);
      useGameStore.setState({ stage: TurnStage.moving });
      usePlayersStore.getState().setSelectedItem(rockItem);

      const { container } = renderBoard();
      const board = container.querySelector('[role="application"]')!;

      fireEvent.keyDown(board, { key: "ArrowDown" });

      expect(usePlayersStore.getState().players[0].coordinate.y).toBe(player.coordinate.y);
    });

    it("does not move player when direction is out of bounds", () => {
      const bottomPlayer = {
        ...player,
        coordinate: { x: 0, y: BOARD_SIZE - 1 },
        stepsRemaining: 3,
      };
      usePlayersStore.getState().setPlayers([bottomPlayer]);
      useGameStore.setState({ stage: TurnStage.moving });

      const { container } = renderBoard();
      const board = container.querySelector('[role="application"]')!;

      fireEvent.keyDown(board, { key: "ArrowDown" });

      expect(usePlayersStore.getState().players[0].coordinate.y).toBe(
        BOARD_SIZE - 1,
      );
    });

    describe("announcements", () => {
      beforeEach(() => {
        vi.useFakeTimers();
      });

      afterEach(() => {
        vi.useRealTimers();
      });

      function pressArrowDown() {
        const { container } = renderBoard();
        fireEvent.keyDown(container.querySelector('[role="application"]')!, {
          key: "ArrowDown",
        });
        act(() => {
          vi.runAllTimers();
        });
        return container.querySelector('[aria-live="assertive"]');
      }

      it("announces the new position when the player moves", () => {
        usePlayersStore
          .getState()
          .setPlayers([{ ...player, stepsRemaining: 3 }]);
        useGameStore.setState({ stage: TurnStage.moving });

        expect(pressArrowDown()).toHaveTextContent("Row 2, column 1");
      });

      it.each([
        {
          reason: "before rolling",
          stage: TurnStage.start,
          stepsRemaining: 0,
        },
        {
          reason: "with no steps remaining",
          stage: TurnStage.moving,
          stepsRemaining: 0,
        },
        {
          reason: "after the game ended",
          stage: TurnStage.end,
          stepsRemaining: 3,
        },
      ])("does not announce a move $reason", ({ stage, stepsRemaining }) => {
        usePlayersStore.getState().setPlayers([{ ...player, stepsRemaining }]);
        useGameStore.setState({ stage });

        expect(pressArrowDown()).toBeEmptyDOMElement();
      });
    });
  });

  describe("rock throwing", () => {
    it("highlights cells within rock range when rock is selected", () => {
      usePlayersStore.getState().setPlayers([player]);
      usePlayersStore.getState().setSelectedItem(rockItem);

      const { container } = renderBoard();

      expect(
        container.querySelectorAll(".selection-highlight").length,
      ).toBeGreaterThan(0);
    });

    it("does not highlight cells when no item is selected", () => {
      usePlayersStore.getState().setPlayers([player]);

      const { container } = renderBoard();

      expect(
        container.querySelector(".selection-highlight"),
      ).not.toBeInTheDocument();
    });

    it("clicking highlighted cell activates pod and clears selected item", () => {
      const podInRange = {
        ...idlePod,
        coordinate: { x: 0, y: 1 },
        state: PodState.idle,
      };
      useBoardStore.getState().setPods([podInRange]);

      const playerWithRock = { ...player, inventory: [rockItem] };
      usePlayersStore.getState().setPlayers([playerWithRock]);
      usePlayersStore.getState().setSelectedItem(rockItem);

      const { container } = renderBoard();

      const highlighted = container.querySelector(".selection-highlight");
      expect(highlighted).toBeInTheDocument();

      const podCellIndex =
        podInRange.coordinate.y * BOARD_SIZE + podInRange.coordinate.x;
      const boardCells = container.querySelectorAll(".board-cell");
      fireEvent.click(boardCells[podCellIndex]);
      const updatedPod = useBoardStore
        .getState()
        .podsMap.get(getCoordinateKey(podInRange.coordinate));

      expect(updatedPod?.state).toBe(PodState.active);
      expect(usePlayersStore.getState().selectedItem).toBeNull();
    });

    it("clicking a cell out of range keeps the rock and clears selected item", () => {
      const playerWithRock = { ...player, inventory: [rockItem] };
      usePlayersStore.getState().setPlayers([playerWithRock]);
      usePlayersStore.getState().setSelectedItem(rockItem);

      const { container } = renderBoard();
      const boardCells = container.querySelectorAll(".board-cell");
      fireEvent.click(boardCells[boardCells.length - 1]);

      expect(usePlayersStore.getState().players[0].inventory).toEqual([
        rockItem,
      ]);
      expect(usePlayersStore.getState().selectedItem).toBeNull();
    });
  });
});
