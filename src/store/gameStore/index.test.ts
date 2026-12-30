import { describe, it, expect } from "vitest";
import gameStore from ".";
import logStore from "../logStore";
import {
  player,
  secondPlayer,
  potionItem,
  rockItem,
  idlePod,
  disabledPod,
  logEntry,
} from "@fixtures";
import { setGame } from "@test";
import { TurnStage, Direction, PodState } from "@types";

const getGame = () => gameStore.getState().game;

describe("gameStore", () => {
  it("setSelectedItem sets and clears selectedItem", () => {
    gameStore.getState().setSelectedItem(rockItem);
    expect(gameStore.getState().selectedItem).toEqual(rockItem);

    gameStore.getState().setSelectedItem(null);
    expect(gameStore.getState().selectedItem).toBeNull();
  });

  describe("startGame", () => {
    it("starts a game with players, pods, items and buildings", () => {
      gameStore.getState().startGame([
        { name: player.name, color: player.color },
        { name: secondPlayer.name, color: secondPlayer.color },
      ]);

      expect(gameStore.getState().gameStarted).toBe(true);
      expect(getGame().players.map(({ name }) => name)).toEqual([
        player.name,
        secondPlayer.name,
      ]);
      expect(getGame().stage).toBe(TurnStage.start);
      expect(getGame().pods.length).toBeGreaterThan(0);
      expect(getGame().items.length).toBeGreaterThan(0);
      expect(getGame().buildings.length).toBeGreaterThan(0);
    });
  });

  it("keeps the whole game when it is converted to JSON and back", () => {
    gameStore.getState().startGame([
      { name: player.name, color: player.color },
      { name: secondPlayer.name, color: secondPlayer.color },
    ]);

    expect(JSON.parse(JSON.stringify(getGame()))).toStrictEqual(getGame());
  });

  describe("restartGame", () => {
    it("starts a new game with the same players and clears the previous one", () => {
      const eliminatedPlayer = {
        ...player,
        healthPoints: 0,
        inventory: [rockItem],
      };
      setGame({
        players: [eliminatedPlayer, secondPlayer],
        currentPlayerIndex: 1,
        stage: TurnStage.end,
        winnerId: secondPlayer.id,
        podsRevealed: true,
        pods: [disabledPod],
      });
      logStore.getState().addLog(logEntry);

      gameStore.getState().restartGame();

      const game = getGame();
      expect(game.players.map(({ name, color }) => ({ name, color }))).toEqual([
        { name: player.name, color: player.color },
        { name: secondPlayer.name, color: secondPlayer.color },
      ]);
      expect(game.players[0].healthPoints).toBeGreaterThan(0);
      expect(game.players[0].inventory).toHaveLength(0);
      expect(game.currentPlayerIndex).toBe(0);
      expect(game.stage).toBe(TurnStage.start);
      expect(game.winnerId).toBeNull();
      expect(game.podsRevealed).toBe(false);
      expect(game.pods.every(({ state }) => state === PodState.idle)).toBe(
        true,
      );
      expect(logStore.getState().logs).toHaveLength(0);
    });
  });

  describe("rollDie", () => {
    it("saves the roll and its log", () => {
      setGame({ players: [player] });
      gameStore.getState().rollDie();

      const { die } = getGame().players[0];
      expect(die).toBeGreaterThan(0);
      expect(logStore.getState().logs.map(({ message }) => message)).toEqual([
        `${player.name} rolled a ${die}`,
      ]);
    });
  });

  describe("movePlayer", () => {
    it("saves the move and its log", () => {
      setGame({
        players: [{ ...player, stepsRemaining: 3 }],
        stage: TurnStage.moving,
      });
      gameStore.getState().movePlayer(Direction.right);

      expect(getGame().players[0].coordinate).toEqual({ x: 1, y: 0 });
      expect(logStore.getState().logs.map(({ message }) => message)).toEqual([
        `${player.name} moved right to [1, 0]`,
      ]);
    });

    it("updates the store once per move", () => {
      const lethalPod = { ...idlePod, coordinate: { x: 1, y: 0 } };
      setGame({
        players: [{ ...player, healthPoints: 1, stepsRemaining: 3 }],
        pods: [lethalPod],
        items: [rockItem],
        stage: TurnStage.moving,
      });
      let updates = 0;
      const unsubscribe = gameStore.subscribe(() => {
        updates += 1;
      });

      gameStore.getState().movePlayer(Direction.right);
      unsubscribe();

      expect(updates).toBe(1);
    });
  });

  describe("consumeItem", () => {
    it("saves the result and its log and clears selectedItem", () => {
      const podInRange = { ...idlePod, coordinate: { x: 1, y: 0 } };
      setGame({
        players: [{ ...player, inventory: [rockItem] }],
        pods: [podInRange],
      });
      gameStore.getState().setSelectedItem(rockItem);
      gameStore.getState().consumeItem({
        itemId: rockItem.id,
        coordinate: podInRange.coordinate,
      });

      expect(getGame().players[0].inventory).toHaveLength(0);
      expect(getGame().pods[0].state).toBe(PodState.active);
      expect(gameStore.getState().selectedItem).toBeNull();
      expect(logStore.getState().logs.map(({ message }) => message)).toEqual([
        `${player.name} activated ${podInRange.name}`,
      ]);
    });

    it("clears selectedItem and keeps the item when its use is rejected", () => {
      setGame({ players: [{ ...player, inventory: [rockItem] }] });
      gameStore.getState().setSelectedItem(rockItem);
      gameStore.getState().consumeItem({
        itemId: rockItem.id,
        coordinate: { x: 3, y: 0 },
      });

      expect(getGame().players[0].inventory).toEqual([rockItem]);
      expect(gameStore.getState().selectedItem).toBeNull();
    });
  });

  describe("finishTurn", () => {
    it("saves the new turn and clears selectedItem", () => {
      setGame({ players: [player, secondPlayer], stage: TurnStage.moving });
      gameStore.getState().setSelectedItem(rockItem);
      gameStore.getState().finishTurn();

      expect(getGame().currentPlayerIndex).toBe(1);
      expect(gameStore.getState().selectedItem).toBeNull();
    });
  });

  it("actions only affect the player whose turn it is", () => {
    const playerWithPotion = { ...secondPlayer, inventory: [potionItem] };
    setGame({ players: [player, playerWithPotion], currentPlayerIndex: 1 });

    gameStore.getState().rollDie();
    gameStore.getState().consumeItem({ itemId: potionItem.id });
    gameStore.getState().movePlayer(Direction.right);

    const [firstPlayer, currentPlayer] = getGame().players;
    expect(firstPlayer).toEqual(player);
    expect(currentPlayer.die).toBeGreaterThan(0);
    expect(currentPlayer.stepsRemaining).toBe(currentPlayer.die - 1);
    expect(currentPlayer.healthPoints).toBe(secondPlayer.healthPoints + 1);
    expect(currentPlayer.coordinate).toEqual({ x: 2, y: 0 });

    const [, movedPlayer] = getGame().players;
    setGame({
      ...getGame(),
      players: [player, { ...movedPlayer, stepsRemaining: 0 }],
    });
    gameStore.getState().finishTurn();
    expect(getGame().players[0]).toEqual(player);
    expect(getGame().players[1].die).toBe(0);
    expect(getGame().currentPlayerIndex).toBe(0);
  });
});
