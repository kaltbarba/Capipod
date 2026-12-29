import { describe, it, expect } from "vitest";
import {
  activePod,
  disabledPod,
  emptyGame,
  idlePod,
  player,
  potionItem,
  rockItem,
  secondPlayer,
} from "@fixtures";
import { Direction, PodState, TurnStage, type GameState } from "@types";
import { movePlayer } from "./movePlayer";

const nextCoordinate = { x: 1, y: 0 };

const movingGame: GameState = {
  ...emptyGame,
  players: [{ ...player, stepsRemaining: 3 }],
  stage: TurnStage.moving,
};

describe("movePlayer", () => {
  it("does nothing if stepsRemaining is 0", () => {
    const { game, logs } = movePlayer({
      game: { ...movingGame, players: [player] },
      direction: Direction.right,
    });

    expect(game.players[0].coordinate).toEqual(player.coordinate);
    expect(logs).toEqual([]);
  });

  it("moves player and decrements stepsRemaining", () => {
    const { game } = movePlayer({
      game: movingGame,
      direction: Direction.right,
    });

    expect(game.players[0].coordinate).toEqual(nextCoordinate);
    expect(game.players[0].stepsRemaining).toBe(2);
  });

  it("counts every move made in a row", () => {
    const direction = Direction.right;
    const firstMove = movePlayer({ game: movingGame, direction });
    const { game } = movePlayer({ game: firstMove.game, direction });

    expect(game.players[0].coordinate).toEqual({ x: 2, y: 0 });
    expect(game.players[0].stepsRemaining).toBe(1);
  });

  it("picks up item on landing", () => {
    const { game } = movePlayer({
      game: { ...movingGame, items: [potionItem] },
      direction: Direction.down,
    });

    expect(game.players[0].inventory).toHaveLength(1);
    expect(game.players[0].inventory[0].id).toBe(potionItem.id);
    expect(game.items).toHaveLength(0);
  });

  it("takes damage from idle pod on landing", () => {
    const { game } = movePlayer({
      game: {
        ...movingGame,
        pods: [{ ...idlePod, coordinate: nextCoordinate }],
      },
      direction: Direction.right,
    });

    expect(game.players[0].healthPoints).toBe(
      player.healthPoints - idlePod.damage,
    );
    expect(game.pods[0].state).toBe(PodState.active);
    expect(game.pods[0].activeTurnsRemaining).toBe(idlePod.duration);
  });

  it("takes damage from active pod on landing without re-activating it", () => {
    const { game } = movePlayer({
      game: {
        ...movingGame,
        pods: [
          { ...activePod, coordinate: nextCoordinate, activeTurnsRemaining: 1 },
        ],
      },
      direction: Direction.right,
    });

    expect(game.players[0].healthPoints).toBe(
      player.healthPoints - activePod.damage,
    );
    expect(game.pods[0].state).toBe(PodState.active);
    expect(game.pods[0].activeTurnsRemaining).toBe(1);
  });

  it("does not take damage from disabled pod on landing", () => {
    const { game } = movePlayer({
      game: {
        ...movingGame,
        pods: [{ ...disabledPod, coordinate: nextCoordinate }],
      },
      direction: Direction.right,
    });

    expect(game.players[0].healthPoints).toBe(player.healthPoints);
  });

  it("does nothing when moving into a building", () => {
    const { game } = movePlayer({
      game: { ...movingGame, buildings: [{ coordinates: [nextCoordinate] }] },
      direction: Direction.right,
    });

    expect(game.players[0].coordinate).toEqual(player.coordinate);
  });

  it("does nothing when moving out of bounds", () => {
    const { game } = movePlayer({
      game: movingGame,
      direction: Direction.left,
    });

    expect(game.players[0].coordinate).toEqual(player.coordinate);
  });

  it("does nothing without a current player", () => {
    expect(
      movePlayer({ game: emptyGame, direction: Direction.right }),
    ).toEqual({ game: emptyGame, logs: [] });
  });

  it("landing on shelter finishes the game", () => {
    const { game, logs } = movePlayer({
      game: {
        ...movingGame,
        pods: [idlePod, activePod],
        shelterCoordinate: nextCoordinate,
      },
      direction: Direction.right,
    });

    expect(game.winnerId).toBe(player.id);
    expect(game.stage).toBe(TurnStage.end);
    expect(game.podsRevealed).toBe(true);
    expect(game.pods.map(({ state }) => state)).toEqual([
      PodState.disabled,
      PodState.disabled,
    ]);
    expect(logs.map(({ message }) => message)).toEqual([
      `${player.name} moved right to [1, 0]`,
      `${player.name} reached the shelter. Game ended.`,
    ]);
  });

  it("continues the game for the others when one player is eliminated", () => {
    const { game } = movePlayer({
      game: {
        ...movingGame,
        players: [
          { ...player, healthPoints: 1, stepsRemaining: 3 },
          secondPlayer,
        ],
        pods: [{ ...idlePod, coordinate: nextCoordinate }],
      },
      direction: Direction.right,
    });

    expect(game.players[0].healthPoints).toBe(0);
    expect(game.players[0].stepsRemaining).toBe(0);
    expect(game.players[1]).toEqual(secondPlayer);
    expect(game.stage).toBe(TurnStage.moving);
    expect(game.winnerId).toBeNull();
  });

  it("ends game with no winner when all players are eliminated", () => {
    const { game } = movePlayer({
      game: {
        ...movingGame,
        players: [{ ...player, healthPoints: 1, stepsRemaining: 3 }],
        pods: [{ ...idlePod, coordinate: nextCoordinate }],
      },
      direction: Direction.right,
    });

    expect(game.stage).toBe(TurnStage.end);
    expect(game.winnerId).toBeNull();
  });

  it("logs everything that happens in a move in order", () => {
    const { logs } = movePlayer({
      game: {
        ...movingGame,
        players: [{ ...player, healthPoints: 1, stepsRemaining: 3 }],
        pods: [{ ...idlePod, coordinate: nextCoordinate }],
        items: [rockItem],
      },
      direction: Direction.right,
    });

    expect(logs.map(({ message }) => message)).toEqual([
      `${player.name} moved right to [1, 0]`,
      `${player.name} activated ${idlePod.name}`,
      `${idlePod.name} dealt ${idlePod.damage} to ${player.name}`,
      `${player.name} was eliminated`,
      `${player.name} picked up ${rockItem.name}`,
      "All players were eliminated. Game over.",
    ]);
  });

  it("does not modify the original game", () => {
    const game = {
      ...movingGame,
      pods: [{ ...idlePod, coordinate: nextCoordinate }],
      items: [rockItem],
    };
    const originalGame = structuredClone(game);

    movePlayer({ game, direction: Direction.right });

    expect(game).toEqual(originalGame);
  });
});
