import { describe, it, expect } from "vitest";
import {
  disabledPod,
  emptyGame,
  idlePod,
  player,
  potionItem,
  rockItem,
  secondPlayer,
} from "@fixtures";
import {
  EffectType,
  ItemCategory,
  PodState,
  TurnStage,
  type GameItem,
  type LogEntry,
} from "@types";
import { consumeItem } from "./consumeItem";

const playerWithRock = { ...player, inventory: [rockItem] };

const getMessages = (logs: LogEntry[]) => logs.map(({ message }) => message);

describe("consumeItem", () => {
  it("heals player and removes item from inventory", () => {
    const { game, logs } = consumeItem({
      game: {
        ...emptyGame,
        players: [{ ...player, inventory: [potionItem] }],
      },
      itemId: potionItem.id,
    });

    expect(game.players[0].healthPoints).toBe(player.healthPoints + 1);
    expect(game.players[0].inventory).toHaveLength(0);
    expect(getMessages(logs)).toEqual([`${player.name} healed for 1 HP`]);
  });

  it("with rock activates pod at target coordinate and removes the rock", () => {
    const podInRange = { ...idlePod, coordinate: { x: 2, y: 0 } };
    const { game, logs } = consumeItem({
      game: { ...emptyGame, players: [playerWithRock], pods: [podInRange] },
      itemId: rockItem.id,
      coordinate: podInRange.coordinate,
    });

    expect(game.pods[0].state).toBe(PodState.active);
    expect(game.players[0].inventory).toHaveLength(0);
    expect(getMessages(logs)).toEqual([
      `${player.name} activated ${podInRange.name}`,
    ]);
  });

  it("with rock changes no pods when no pod at coordinate", () => {
    const { game, logs } = consumeItem({
      game: { ...emptyGame, players: [playerWithRock], pods: [idlePod] },
      itemId: rockItem.id,
      coordinate: { x: 0, y: 2 },
    });

    expect(game.players[0].inventory).toHaveLength(0);
    expect(game.pods).toEqual([idlePod]);
    expect(logs).toEqual([]);
  });

  it("with holo item reveals all pods", () => {
    const holoItem: GameItem = {
      ...rockItem,
      id: "holo-1",
      category: ItemCategory.holo,
      effect: { type: EffectType.revealPods },
    };
    const { game, logs } = consumeItem({
      game: { ...emptyGame, players: [{ ...player, inventory: [holoItem] }] },
      itemId: holoItem.id,
    });

    expect(game.podsRevealed).toBe(true);
    expect(getMessages(logs)).toEqual(["All pods are now visible"]);
  });

  it.each([
    { reason: "beyond its range", coordinate: { x: 3, y: 0 } },
    { reason: "diagonal to the player", coordinate: { x: 1, y: 1 } },
    { reason: "on the player's own cell", coordinate: { x: 0, y: 0 } },
  ])("rejects a rock target $reason", ({ coordinate }) => {
    const { game } = consumeItem({
      game: {
        ...emptyGame,
        players: [playerWithRock],
        pods: [{ ...idlePod, coordinate }],
      },
      itemId: rockItem.id,
      coordinate,
    });

    expect(game.pods[0].state).toBe(PodState.idle);
    expect(game.players[0].inventory).toEqual([rockItem]);
  });

  it("rejects a rock target behind a building", () => {
    const coordinate = { x: 2, y: 0 };
    const { game } = consumeItem({
      game: {
        ...emptyGame,
        players: [playerWithRock],
        pods: [{ ...idlePod, coordinate }],
        buildings: [{ coordinates: [{ x: 1, y: 0 }] }],
      },
      itemId: rockItem.id,
      coordinate,
    });

    expect(game.pods[0].state).toBe(PodState.idle);
    expect(game.players[0].inventory).toEqual([rockItem]);
  });

  it("with rock does not restart or log a disabled pod", () => {
    const coordinate = { x: 1, y: 0 };
    const spentPod = { ...disabledPod, coordinate, duration: 3 };
    const { game, logs } = consumeItem({
      game: { ...emptyGame, players: [playerWithRock], pods: [spentPod] },
      itemId: rockItem.id,
      coordinate,
    });

    expect(game.pods).toEqual([spentPod]);
    expect(logs).toEqual([]);
  });

  it("does not let an eliminated player heal", () => {
    const eliminatedPlayer = {
      ...player,
      healthPoints: 0,
      inventory: [potionItem],
    };
    const { game } = consumeItem({
      game: { ...emptyGame, players: [eliminatedPlayer] },
      itemId: potionItem.id,
    });

    expect(game.players[0]).toEqual(eliminatedPlayer);
  });

  it("does nothing when the game has ended", () => {
    const game = {
      ...emptyGame,
      players: [{ ...player, inventory: [potionItem] }],
      stage: TurnStage.end,
    };

    expect(consumeItem({ game, itemId: potionItem.id })).toEqual({
      game,
      logs: [],
    });
  });

  it("does nothing when the current player does not have the item", () => {
    const playerWithPotion = { ...secondPlayer, inventory: [potionItem] };
    const { game } = consumeItem({
      game: { ...emptyGame, players: [player, playerWithPotion] },
      itemId: potionItem.id,
    });

    expect(game.players).toEqual([player, playerWithPotion]);
  });

  it("does not modify the original game", () => {
    const podInRange = { ...idlePod, coordinate: { x: 1, y: 0 } };
    const game = {
      ...emptyGame,
      players: [playerWithRock],
      pods: [podInRange],
    };
    const originalGame = structuredClone(game);

    consumeItem({
      game,
      itemId: rockItem.id,
      coordinate: podInRange.coordinate,
    });

    expect(game).toEqual(originalGame);
  });
});
