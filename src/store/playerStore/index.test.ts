import { describe, it, expect } from "vitest";
import playerStore from ".";
import boardStore from "../boardStore";
import gameStore from "../gameStore";
import logStore from "../logStore";
import {
  player,
  secondPlayer,
  potionItem,
  rockItem,
  idlePod,
  activePod,
  disabledPod,
} from "../../test/fixtures";
import { getCoordinateKey } from "../../utils";
import { TurnStage, Direction, PodState } from "../../types";

describe("playerStore", () => {
  it("setPlayers sets players and playersMap", () => {
    expect(playerStore.getState().players.length).toBe(0);

    playerStore.getState().setPlayers([player]);
    expect(playerStore.getState().players.length).toBe(1);
    expect(
      playerStore
        .getState()
        .playersMap.get(getCoordinateKey(player.coordinate)),
    ).toBe(player);
  });

  it("setSelectedItem sets and clears selectedItem", () => {
    playerStore.getState().setSelectedItem(rockItem);
    expect(playerStore.getState().selectedItem).toEqual(rockItem);

    playerStore.getState().setSelectedItem(null);
    expect(playerStore.getState().selectedItem).toBeNull();
  });

  it("rollDie sets die and stepsRemaining", () => {
    playerStore.getState().setPlayers([player]);
    playerStore.getState().rollDie();

    const updatedPlayer = playerStore.getState().players[0];
    expect(updatedPlayer.die).toBeGreaterThanOrEqual(1);
    expect(updatedPlayer.die).toBeLessThanOrEqual(6);
    expect(updatedPlayer.stepsRemaining).toBe(updatedPlayer.die);
  });

  it("consumeItem heals player and removes item from inventory", () => {
    const playerWithPotion = { ...player, inventory: [potionItem] };
    playerStore.getState().setPlayers([playerWithPotion]);

    playerStore
      .getState()
      .consumeItem({ itemId: potionItem.id });

    const updatedPlayer = playerStore.getState().players[0];
    expect(updatedPlayer.healthPoints).toBe(player.healthPoints + 1);
    expect(updatedPlayer.inventory.length).toBe(0);
  });

  it("consumeItem removes rock from inventory and clears selectedItem", () => {
    const playerWithRock = { ...player, inventory: [rockItem] };
    playerStore.getState().setPlayers([playerWithRock]);
    playerStore.getState().setSelectedItem(rockItem);
    const podInRange = { ...idlePod, coordinate: { x: 1, y: 0 } };
    boardStore.getState().setPods([podInRange]);
    playerStore.getState().consumeItem({
      itemId: rockItem.id,
      coordinate: podInRange.coordinate,
    });

    const updatedPlayer = playerStore.getState().players[0];
    expect(updatedPlayer.inventory.length).toBe(0);
    expect(playerStore.getState().selectedItem).toBeNull();
  });

  it("movePlayer does nothing if stepsRemaining is 0", () => {
    playerStore.getState().setPlayers([player]);
    playerStore.getState().movePlayer(Direction.right);
    expect(playerStore.getState().players[0].coordinate).toEqual(
      player.coordinate,
    );
  });

  it("movePlayer moves player and decrements stepsRemaining", () => {
    const movingPlayer = { ...player, stepsRemaining: 3 };
    playerStore.getState().setPlayers([movingPlayer]);
    gameStore.setState({ stage: TurnStage.moving });
    playerStore.getState().movePlayer(Direction.right);

    const updatedPlayer = playerStore.getState().players[0];
    expect(updatedPlayer.coordinate).toEqual({ x: 1, y: 0 });
    expect(updatedPlayer.stepsRemaining).toBe(2);
  });

  it("movePlayer picks up item on landing", () => {
    const movingPlayer = { ...player, stepsRemaining: 3 };
    playerStore.getState().setPlayers([movingPlayer]);
    boardStore.getState().setItems([potionItem]);
    gameStore.setState({ stage: TurnStage.moving });
    playerStore.getState().movePlayer(Direction.down);

    const updatedPlayer = playerStore.getState().players[0];
    expect(updatedPlayer.inventory.length).toBe(1);
    expect(updatedPlayer.inventory[0].id).toBe(potionItem.id);
  });

  it("movePlayer takes damage from idle pod on landing", () => {
    const movingPlayer = { ...player, stepsRemaining: 3 };
    const podAtNextCoordinate = { ...idlePod, coordinate: { x: 1, y: 0 } };
    playerStore.getState().setPlayers([movingPlayer]);
    boardStore.getState().setPods([podAtNextCoordinate]);
    gameStore.setState({ stage: TurnStage.moving });
    playerStore.getState().movePlayer(Direction.right);

    const updatedPlayer = playerStore.getState().players[0];
    expect(updatedPlayer.healthPoints).toBe(
      player.healthPoints - podAtNextCoordinate.damage,
    );
  });

  it("movePlayer takes damage from active pod on landing without re-activating it", () => {
    const movingPlayer = { ...player, stepsRemaining: 3 };
    const podAtNextCoordinate = { ...activePod, coordinate: { x: 1, y: 0 } };
    playerStore.getState().setPlayers([movingPlayer]);
    boardStore.getState().setPods([podAtNextCoordinate]);
    gameStore.setState({ stage: TurnStage.moving });
    playerStore.getState().movePlayer(Direction.right);

    const updatedPlayer = playerStore.getState().players[0];
    expect(updatedPlayer.healthPoints).toBe(
      player.healthPoints - podAtNextCoordinate.damage,
    );

    const pod = boardStore
      .getState()
      .podsMap.get(getCoordinateKey(podAtNextCoordinate.coordinate));
    expect(pod?.state).toBe(PodState.active);
  });

  it("movePlayer does not take damage from disabled pod on landing", () => {
    const movingPlayer = { ...player, stepsRemaining: 3 };
    const podAtNextCoordinate = { ...disabledPod, coordinate: { x: 1, y: 0 } };
    playerStore.getState().setPlayers([movingPlayer]);
    boardStore.getState().setPods([podAtNextCoordinate]);
    gameStore.setState({ stage: TurnStage.moving });
    playerStore.getState().movePlayer(Direction.right);

    expect(playerStore.getState().players[0].healthPoints).toBe(
      player.healthPoints,
    );
  });

  it("movePlayer does nothing when moving into a building", () => {
    const movingPlayer = { ...player, stepsRemaining: 3 };
    const buildingAtNextCoordinate = { coordinates: [{ x: 1, y: 0 }] };
    playerStore.getState().setPlayers([movingPlayer]);
    boardStore.getState().setBuildings([buildingAtNextCoordinate]);
    gameStore.setState({ stage: TurnStage.moving });
    playerStore.getState().movePlayer(Direction.right);

    expect(playerStore.getState().players[0].coordinate).toEqual(
      player.coordinate,
    );
  });

  it("movePlayer does nothing when moving out of bounds", () => {
    const movingPlayer = { ...player, stepsRemaining: 3 };
    playerStore.getState().setPlayers([movingPlayer]);
    gameStore.setState({ stage: TurnStage.moving });
    playerStore.getState().movePlayer(Direction.left);

    expect(playerStore.getState().players[0].coordinate).toEqual(
      player.coordinate,
    );
  });

  it("movePlayer landing on shelter finishes the game", () => {
    const shelterCoordinate = { x: 1, y: 0 };
    const movingPlayer = { ...player, stepsRemaining: 3 };
    playerStore.getState().setPlayers([movingPlayer]);
    boardStore
      .getState()
      .setShelterCoordinate({ coordinate: shelterCoordinate });
    gameStore.setState({ stage: TurnStage.moving });
    playerStore.getState().movePlayer(Direction.right);

    expect(gameStore.getState().winner?.id).toBe(player.id);
  });

  it("movePlayer ends game with no winner when all players are eliminated", () => {
    const dyingPlayer = { ...player, healthPoints: 1, stepsRemaining: 3 };
    const lethalPod = { ...idlePod, coordinate: { x: 1, y: 0 } };
    playerStore.getState().setPlayers([dyingPlayer]);
    boardStore.getState().setPods([lethalPod]);
    gameStore.setState({ stage: TurnStage.moving });

    playerStore.getState().movePlayer(Direction.right);

    expect(gameStore.getState().stage).toBe(TurnStage.end);
    expect(gameStore.getState().winner).toBeUndefined();
  });

  it("finishTurn resets player steps and advances to next player", () => {
    const secondPlayer = {
      ...player,
      id: "player-2",
      coordinate: { x: 2, y: 0 },
    };
    const movingPlayer = { ...player, stepsRemaining: 2, die: 4 };
    playerStore.getState().setPlayers([movingPlayer, secondPlayer]);
    playerStore.getState().finishTurn();

    expect(playerStore.getState().players[0].stepsRemaining).toBe(0);
    expect(playerStore.getState().players[0].die).toBe(0);
    expect(gameStore.getState().currentPlayerIndex).toBe(1);
  });

  it("finishTurn does not damage a player standing on an active pod", () => {
    const playerOnPod = { ...player, coordinate: activePod.coordinate };
    playerStore.getState().setPlayers([playerOnPod]);
    boardStore.getState().setPods([activePod]);
    playerStore.getState().finishTurn();

    expect(boardStore.getState().pods[0].activeTurnsRemaining).toBe(
      activePod.activeTurnsRemaining - 1,
    );
    expect(playerStore.getState().players[0].healthPoints).toBe(
      player.healthPoints,
    );
  });

  it("consumeItem with rock activates pod at target coordinate", () => {
    const playerWithRock = { ...player, inventory: [rockItem] };
    playerStore.getState().setPlayers([playerWithRock]);
    const podInRange = { ...idlePod, coordinate: { x: 2, y: 0 } };
    boardStore.getState().setPods([podInRange]);
    playerStore.getState().consumeItem({
      itemId: rockItem.id,
      coordinate: podInRange.coordinate,
    });

    const pod = boardStore
      .getState()
      .podsMap.get(getCoordinateKey(podInRange.coordinate));
    expect(pod?.state).toBe(PodState.active);
  });

  it("consumeItem with rock does nothing when no pod at coordinate", () => {
    const playerWithRock = { ...player, inventory: [rockItem] };
    playerStore.getState().setPlayers([playerWithRock]);
    playerStore.getState().consumeItem({
      itemId: rockItem.id,
      coordinate: { x: 0, y: 2 },
    });

    expect(playerStore.getState().players[0].inventory).toHaveLength(0);
  });

  it("consumeItem with holo item reveals all pods", () => {
    const holoItem = {
      ...rockItem,
      id: "holo-1",
      category: "holo" as const,
      effect: { type: "revealPods" as const },
    };
    const playerWithHolo = { ...player, inventory: [holoItem] };
    playerStore.getState().setPlayers([playerWithHolo]);
    playerStore
      .getState()
      .consumeItem({ itemId: holoItem.id });

    expect(gameStore.getState().podsRevealed).toBe(true);
  });

  it.each([
    { reason: "beyond its range", coordinate: { x: 3, y: 0 } },
    { reason: "diagonal to the player", coordinate: { x: 1, y: 1 } },
    { reason: "on the player's own cell", coordinate: { x: 0, y: 0 } },
  ])("consumeItem rejects a rock target $reason", ({ coordinate }) => {
    const playerWithRock = { ...player, inventory: [rockItem] };
    playerStore.getState().setPlayers([playerWithRock]);
    boardStore.getState().setPods([{ ...idlePod, coordinate }]);
    playerStore
      .getState()
      .consumeItem({ itemId: rockItem.id, coordinate });

    expect(boardStore.getState().pods[0].state).toBe(PodState.idle);
    expect(playerStore.getState().players[0].inventory).toEqual([rockItem]);
  });

  it("consumeItem rejects a rock target behind a building", () => {
    const coordinate = { x: 2, y: 0 };
    const playerWithRock = { ...player, inventory: [rockItem] };
    playerStore.getState().setPlayers([playerWithRock]);
    boardStore.getState().setPods([{ ...idlePod, coordinate }]);
    boardStore.getState().setBuildings([{ coordinates: [{ x: 1, y: 0 }] }]);
    playerStore
      .getState()
      .consumeItem({ itemId: rockItem.id, coordinate });

    expect(boardStore.getState().pods[0].state).toBe(PodState.idle);
    expect(playerStore.getState().players[0].inventory).toEqual([rockItem]);
  });

  it("consumeItem with rock does not restart or log a disabled pod", () => {
    const coordinate = { x: 1, y: 0 };
    const playerWithRock = { ...player, inventory: [rockItem] };
    playerStore.getState().setPlayers([playerWithRock]);
    boardStore.getState().setPods([{ ...disabledPod, coordinate }]);
    playerStore
      .getState()
      .consumeItem({ itemId: rockItem.id, coordinate });

    expect(boardStore.getState().pods[0].state).toBe(PodState.disabled);
    expect(logStore.getState().logs).toHaveLength(0);
  });

  it("consumeItem does not let an eliminated player heal", () => {
    const eliminatedPlayer = {
      ...player,
      healthPoints: 0,
      inventory: [potionItem],
    };
    playerStore.getState().setPlayers([eliminatedPlayer]);
    playerStore
      .getState()
      .consumeItem({ itemId: potionItem.id });

    expect(playerStore.getState().players[0]).toEqual(eliminatedPlayer);
  });

  it("consumeItem does nothing when the current player does not have the item", () => {
    const playerWithPotion = { ...secondPlayer, inventory: [potionItem] };
    playerStore.getState().setPlayers([player, playerWithPotion]);
    playerStore.getState().consumeItem({ itemId: potionItem.id });

    expect(playerStore.getState().players).toEqual([player, playerWithPotion]);
  });

  it("actions only affect the player whose turn it is", () => {
    const playerWithPotion = { ...secondPlayer, inventory: [potionItem] };
    playerStore.getState().setPlayers([player, playerWithPotion]);
    gameStore.setState({ currentPlayerIndex: 1 });

    playerStore.getState().rollDie();
    playerStore.getState().consumeItem({ itemId: potionItem.id });
    playerStore.getState().movePlayer(Direction.right);

    const [firstPlayer, currentPlayer] = playerStore.getState().players;
    expect(firstPlayer).toEqual(player);
    expect(currentPlayer.die).toBeGreaterThan(0);
    expect(currentPlayer.stepsRemaining).toBe(currentPlayer.die - 1);
    expect(currentPlayer.healthPoints).toBe(secondPlayer.healthPoints + 1);
    expect(currentPlayer.coordinate).toEqual({ x: 2, y: 0 });

    playerStore.getState().finishTurn();
    expect(playerStore.getState().players[0]).toEqual(player);
    expect(playerStore.getState().players[1].die).toBe(0);
    expect(gameStore.getState().currentPlayerIndex).toBe(0);
  });

  it("movePlayer counts every move made in a row", () => {
    playerStore.getState().setPlayers([{ ...player, stepsRemaining: 3 }]);
    gameStore.setState({ stage: TurnStage.moving });
    const { movePlayer } = playerStore.getState();

    movePlayer(Direction.right);
    movePlayer(Direction.right);

    const updatedPlayer = playerStore.getState().players[0];
    expect(updatedPlayer.coordinate).toEqual({ x: 2, y: 0 });
    expect(updatedPlayer.stepsRemaining).toBe(1);
  });
});
