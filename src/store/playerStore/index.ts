import { create } from "zustand";
import { DIE_SIDES } from "@/constants";

import logStore from "../logStore";
import boardStore from "../boardStore";
import gameStore from "../gameStore";

import {
  getCoordinateKey,
  getNextCoordinate,
  getThrowableCoordinateKeys,
  isCellWalkable,
  logEntry,
} from "@utils";

import {
  Direction,
  TurnStage,
  EffectType,
  Trigger,
  PodState,
  type Coordinate,
  type CoordinateKey,
  type Player,
  type GameItem,
  type Pod,
  type EffectHandler,
  type EffectContext,
  type EffectResult,
} from "@types";

type ConsumeItemParams = {
  itemId: string;
  coordinate?: Coordinate;
};

interface PlayerState {
  players: Player[];
  setPlayers: (players: Player[]) => void;
  playersMap: Map<CoordinateKey, Player>;

  rollDie: () => void;
  movePlayer: (direction: Direction) => void;
  consumeItem: (params: ConsumeItemParams) => void;

  selectedItem: GameItem | null;
  setSelectedItem: (item: GameItem | null) => void;

  finishTurn: () => void;
}

function getCurrentPlayer(): Player | undefined {
  return usePlayersStore.getState().players[
    gameStore.getState().currentPlayerIndex
  ];
}

function isMovingAllowed({
  player,
  nextCoordinate,
}: {
  player: Player;
  nextCoordinate: Coordinate;
}): boolean {
  const gameState = gameStore.getState();
  const boardState = boardStore.getState();

  if (
    !player.stepsRemaining ||
    player.healthPoints <= 0 ||
    gameState.stage !== TurnStage.moving
  )
    return false;

  return isCellWalkable({
    coordinate: nextCoordinate,
    boardSize: boardState.size,
    buildingsMap: boardState.buildingsMap,
  });
}

function isItemUseAllowed({
  player,
  item,
  coordinate,
}: {
  player: Player;
  item: GameItem;
  coordinate?: Coordinate;
}): boolean {
  if (player.healthPoints <= 0) return false;
  if (item.effect.type !== EffectType.activatePod) return true;
  if (!coordinate) return false;

  return getThrowableCoordinateKeys({
    origin: player.coordinate,
    range: item.effect.range,
    buildingsMap: boardStore.getState().buildingsMap,
  }).has(getCoordinateKey(coordinate));
}

const effectHandler: EffectHandler = {
  [EffectType.heal]: ({ player, effect }) => {
    return {
      playerUpdate: { healthPoints: player.healthPoints + effect.amount },
      log: logEntry.playerHealed({
        amount: effect.amount,
        playerName: player.name,
      }),
    };
  },
  [EffectType.activatePod]: ({ coordinate }) => {
    if (!coordinate) return {};

    return { boardUpdate: { activatePod: getCoordinateKey(coordinate) } };
  },
  [EffectType.revealPods]: () => {
    gameStore.getState().revealPods();
    return {};
  },
};

function handlePodInteraction({
  player,
  pod,
}: {
  player: Player;
  pod: Pod;
}): Player {
  if (pod.state === PodState.disabled) return player;

  if (pod.state === PodState.idle) {
    boardStore.getState().activatePod(getCoordinateKey(pod.coordinate));
  }

  const updatedPlayer = {
    ...player,
    healthPoints: player.healthPoints - pod.damage,
  };

  logStore
    .getState()
    .addLog(
      logEntry.podActivated({ playerName: player.name, podName: pod.name }),
    );
  logStore.getState().addLog(
    logEntry.podDamagedPlayer({
      playerName: player.name,
      podDamage: pod.damage,
      podName: pod.name,
    }),
  );

  if (updatedPlayer.healthPoints <= 0) {
    logStore
      .getState()
      .addLog(logEntry.playerEliminated({ playerName: player.name }));
    return { ...updatedPlayer, stepsRemaining: 0 };
  }

  return updatedPlayer;
}

function handleAllPlayersEliminated(players: Player[]): boolean {
  if (!players.every((p) => p.healthPoints <= 0)) return false;
  logStore.getState().addLog(logEntry.allPlayersEliminated());
  gameStore.getState().finish({});
  return true;
}

function handleItemPickup({
  player,
  item,
}: {
  player: Player;
  item: GameItem;
}): Player {
  if (item.trigger !== Trigger.pickup) return player;

  logStore
    .getState()
    .addLog(
      logEntry.itemPickedUp({ playerName: player.name, itemName: item.name }),
    );
  boardStore.getState().removeItem(getCoordinateKey(item.coordinate));
  return { ...player, inventory: [...player.inventory, item] };
}

function replacePlayer({
  players,
  updatedPlayer,
}: {
  players: Player[];
  updatedPlayer: Player;
}): Player[] {
  return players.map((p) => (p.id === updatedPlayer.id ? updatedPlayer : p));
}

const usePlayersStore = create<PlayerState>((set, get) => ({
  players: [],
  playersMap: new Map(),
  setPlayers: (players) => {
    const playersMap = new Map<CoordinateKey, Player>(
      players.map((player) => [getCoordinateKey(player.coordinate), player]),
    );
    set({ players, playersMap });
  },

  consumeItem: ({ itemId, coordinate }) => {
    const player = getCurrentPlayer();
    const item = player?.inventory.find(({ id }) => id === itemId);
    if (!player || !item) return;
    if (!isItemUseAllowed({ player, item, coordinate })) return;

    const handler = effectHandler[item.effect.type] as (
      ctx: EffectContext,
    ) => EffectResult;
    const effectResult = handler({
      effect: item.effect,
      player,
      coordinate,
    });

    const updatedPlayer: Player = {
      ...player,
      ...effectResult.playerUpdate,
      inventory: player.inventory.filter((i) => i.id !== item.id),
    };

    if (effectResult.log) logStore.getState().addLog(effectResult.log);

    if (effectResult.boardUpdate?.activatePod) {
      const boardState = boardStore.getState();
      const pod = boardState.podsMap.get(effectResult.boardUpdate.activatePod);
      if (pod && pod.state !== PodState.disabled) {
        boardState.activatePod(effectResult.boardUpdate.activatePod);
        logStore.getState().addLog(
          logEntry.podActivated({
            playerName: player.name,
            podName: pod.name,
          }),
        );
      }
    }

    // gotta use get().setplayers instead of set(players) directly cuz there the map gets updated and my components are consuming it
    get().setPlayers(replacePlayer({ players: get().players, updatedPlayer }));
    set({ selectedItem: null });
  },

  rollDie: () => {
    const player = getCurrentPlayer();
    if (!player) return;

    const die = Math.floor(Math.random() * DIE_SIDES) + 1;
    const updatedPlayer: Player = { ...player, die, stepsRemaining: die };

    get().setPlayers(replacePlayer({ players: get().players, updatedPlayer }));
    gameStore.getState().setStage(TurnStage.moving);
    logStore
      .getState()
      .addLog(
        logEntry.playerRolledDie({ playerName: player.name, dieValue: die }),
      );
  },

  movePlayer: (direction) => {
    const player = getCurrentPlayer();
    if (!player) return;

    const nextCoordinate = getNextCoordinate({
      coordinate: player.coordinate,
      direction,
    });
    const nextCoordinateKey = getCoordinateKey(nextCoordinate);

    if (!isMovingAllowed({ player, nextCoordinate })) return;

    const boardState = boardStore.getState();
    const logState = logStore.getState();
    const gameState = gameStore.getState();

    let updatedPlayer: Player = {
      ...player,
      coordinate: nextCoordinate,
      stepsRemaining: player.stepsRemaining - 1,
    };

    logState.addLog(
      logEntry.playerMoved({
        playerName: player.name,
        coordinate: nextCoordinate,
        direction,
      }),
    );

    const podAtCoordinate = boardState.podsMap.get(nextCoordinateKey);
    if (podAtCoordinate) {
      updatedPlayer = handlePodInteraction({
        player: updatedPlayer,
        pod: podAtCoordinate,
      });
    }

    const itemAtCoordinate = boardState.itemsMap.get(nextCoordinateKey);
    if (itemAtCoordinate) {
      updatedPlayer = handleItemPickup({
        player: updatedPlayer,
        item: itemAtCoordinate,
      });
    }

    get().setPlayers(replacePlayer({ players: get().players, updatedPlayer }));

    if (handleAllPlayersEliminated(get().players)) return;

    if (nextCoordinateKey === getCoordinateKey(boardState.shelterCoordinate)) {
      gameState.finish({ winner: player });
      logState.addLog(
        logEntry.playerReachedShelter({ playerName: player.name }),
      );
    }
  },

  selectedItem: null,
  setSelectedItem: (selectedItem) => {
    set({ selectedItem });
  },

  finishTurn: () => {
    const player = getCurrentPlayer();
    if (!player) return;

    boardStore.getState().tickPods();
    gameStore.getState().setStage(TurnStage.start);

    const updatedPlayer: Player = { ...player, die: 0, stepsRemaining: 0 };
    set((state) => ({
      players: replacePlayer({ players: state.players, updatedPlayer }),
      selectedItem: null,
    }));

    const players = get().players;
    const totalPlayers = players.length;
    let nextIndex =
      (gameStore.getState().currentPlayerIndex + 1) % totalPlayers;
    while (players[nextIndex].healthPoints <= 0) {
      nextIndex = (nextIndex + 1) % totalPlayers;
    }
    gameStore.setState({ currentPlayerIndex: nextIndex });
  },
}));

export default usePlayersStore;
