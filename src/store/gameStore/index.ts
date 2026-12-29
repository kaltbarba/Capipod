import { create } from "zustand";

import { BOARD_SIZE, DIE_SIDES, SHELTER_COORDINATE } from "@/constants";
import buildings from "@/data/buildings";
import { createGame } from "@/game/createGame";

import logStore from "../logStore";

import {
  getCoordinateKey,
  getNextCoordinate,
  getThrowableCoordinateKeys,
  isCellWalkable,
  logEntry,
  mapBuildingsByCoordinate,
  mapByCoordinate,
} from "@utils";

import {
  Direction,
  TurnStage,
  EffectType,
  Trigger,
  PodState,
  type Coordinate,
  type CoordinateKey,
  type EffectContext,
  type EffectHandler,
  type EffectResult,
  type GameItem,
  type GameState,
  type LogEntry,
  type Player,
  type PlayerConfig,
  type Pod,
} from "@types";

type ConsumeItemParams = {
  itemId: string;
  coordinate?: Coordinate;
};

interface GameStore {
  game: GameState;
  gameStarted: boolean;
  startGame: (playerConfigs: PlayerConfig[]) => void;
  restartGame: () => void;

  rollDie: () => void;
  movePlayer: (direction: Direction) => void;
  consumeItem: (params: ConsumeItemParams) => void;
  finishTurn: () => void;

  selectedItem: GameItem | null;
  setSelectedItem: (item: GameItem | null) => void;
}

const emptyGame: GameState = {
  players: [],
  currentPlayerIndex: 0,
  stage: TurnStage.start,
  winner: undefined,
  boardSize: BOARD_SIZE,
  shelterCoordinate: SHELTER_COORDINATE,
  buildingsMap: new Map(),
  pods: [],
  podsRevealed: false,
  itemsMap: new Map(),
};

function addLog(log: LogEntry) {
  logStore.getState().addLog(log);
}

function getCurrentPlayer({
  players,
  currentPlayerIndex,
}: GameState): Player | undefined {
  return players[currentPlayerIndex];
}

function getNextPlayerIndex({
  players,
  currentPlayerIndex,
}: GameState): number {
  for (let offset = 1; offset <= players.length; offset++) {
    const index = (currentPlayerIndex + offset) % players.length;
    if (players[index].healthPoints > 0) return index;
  }
  return currentPlayerIndex;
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

function findPod({
  pods,
  coordinateKey,
}: {
  pods: Pod[];
  coordinateKey: CoordinateKey;
}): Pod | undefined {
  return pods.find((pod) => getCoordinateKey(pod.coordinate) === coordinateKey);
}

function activatePod({ pods, podId }: { pods: Pod[]; podId: Pod["id"] }): Pod[] {
  return pods.map((pod) =>
    pod.id === podId
      ? {
          ...pod,
          state: PodState.active,
          activeTurnsRemaining: pod.duration,
        }
      : pod,
  );
}

function tickPods(pods: Pod[]): Pod[] {
  return pods.map((pod) => {
    if (pod.state !== PodState.active) return pod;
    const activeTurnsRemaining = pod.activeTurnsRemaining - 1;
    return {
      ...pod,
      activeTurnsRemaining,
      state: activeTurnsRemaining <= 0 ? PodState.disabled : PodState.active,
    };
  });
}

function disableAllPods(pods: Pod[]): Pod[] {
  return pods.map((pod) => ({
    ...pod,
    state: PodState.disabled,
    activeTurnsRemaining: 0,
    duration: 0,
  }));
}

function removeItem({
  itemsMap,
  coordinateKey,
}: {
  itemsMap: GameState["itemsMap"];
  coordinateKey: CoordinateKey;
}): GameState["itemsMap"] {
  const remainingItems = new Map(itemsMap);
  remainingItems.delete(coordinateKey);
  return remainingItems;
}

function finishGame({
  game,
  winner,
}: {
  game: GameState;
  winner?: Player;
}): GameState {
  return {
    ...game,
    stage: TurnStage.end,
    winner,
    podsRevealed: true,
    pods: disableAllPods(game.pods),
  };
}

function isMovingAllowed({
  game,
  player,
  nextCoordinate,
}: {
  game: GameState;
  player: Player;
  nextCoordinate: Coordinate;
}): boolean {
  if (
    !player.stepsRemaining ||
    player.healthPoints <= 0 ||
    game.stage !== TurnStage.moving
  )
    return false;

  return isCellWalkable({
    coordinate: nextCoordinate,
    boardSize: game.boardSize,
    buildingsMap: game.buildingsMap,
  });
}

function isItemUseAllowed({
  game,
  player,
  item,
  coordinate,
}: {
  game: GameState;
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
    buildingsMap: game.buildingsMap,
  }).has(getCoordinateKey(coordinate));
}

const effectHandler: EffectHandler = {
  [EffectType.heal]: ({ player, effect }) => ({
    playerUpdate: { healthPoints: player.healthPoints + effect.amount },
    log: logEntry.playerHealed({
      amount: effect.amount,
      playerName: player.name,
    }),
  }),
  [EffectType.activatePod]: ({ game, player, coordinate }) => {
    if (!coordinate) return {};

    const pod = findPod({
      pods: game.pods,
      coordinateKey: getCoordinateKey(coordinate),
    });
    if (!pod || pod.state === PodState.disabled) return {};

    return {
      gameUpdate: { pods: activatePod({ pods: game.pods, podId: pod.id }) },
      log: logEntry.podActivated({
        playerName: player.name,
        podName: pod.name,
      }),
    };
  },
  [EffectType.revealPods]: () => ({
    gameUpdate: { podsRevealed: true },
    log: logEntry.allPodsRevealed(),
  }),
};

function takePodDamage({ player, pod }: { player: Player; pod: Pod }): Player {
  const healthPoints = player.healthPoints - pod.damage;

  addLog(logEntry.podActivated({ playerName: player.name, podName: pod.name }));
  addLog(
    logEntry.podDamagedPlayer({
      playerName: player.name,
      podDamage: pod.damage,
      podName: pod.name,
    }),
  );

  if (healthPoints <= 0) {
    addLog(logEntry.playerEliminated({ playerName: player.name }));
    return { ...player, healthPoints, stepsRemaining: 0 };
  }

  return { ...player, healthPoints };
}

function pickUpItem({
  player,
  item,
}: {
  player: Player;
  item: GameItem;
}): Player {
  addLog(
    logEntry.itemPickedUp({ playerName: player.name, itemName: item.name }),
  );
  return { ...player, inventory: [...player.inventory, item] };
}

const useGameStore = create<GameStore>((set, get) => ({
  game: emptyGame,
  gameStarted: false,

  startGame: (playerConfigs) => {
    const { players, pods, items } = createGame({
      playerConfigs,
      boardSize: emptyGame.boardSize,
      shelterCoordinate: emptyGame.shelterCoordinate,
      buildings,
    });

    set({
      game: {
        ...emptyGame,
        players,
        pods,
        itemsMap: mapByCoordinate(items),
        buildingsMap: mapBuildingsByCoordinate(buildings),
      },
      gameStarted: true,
      selectedItem: null,
    });
  },

  restartGame: () => {
    const playerConfigs = get().game.players.map(({ name, color }) => ({
      name,
      color,
    }));
    logStore.getState().clearLogs();
    get().startGame(playerConfigs);
  },

  rollDie: () => {
    const { game } = get();
    const player = getCurrentPlayer(game);
    if (!player) return;

    const die = Math.floor(Math.random() * DIE_SIDES) + 1;
    const updatedPlayer: Player = { ...player, die, stepsRemaining: die };

    set({
      game: {
        ...game,
        stage: TurnStage.moving,
        players: replacePlayer({ players: game.players, updatedPlayer }),
      },
    });
    addLog(
      logEntry.playerRolledDie({ playerName: player.name, dieValue: die }),
    );
  },

  movePlayer: (direction) => {
    const { game } = get();
    const player = getCurrentPlayer(game);
    if (!player) return;

    const nextCoordinate = getNextCoordinate({
      coordinate: player.coordinate,
      direction,
    });
    if (!isMovingAllowed({ game, player, nextCoordinate })) return;

    const coordinateKey = getCoordinateKey(nextCoordinate);
    let { pods, itemsMap } = game;
    let updatedPlayer: Player = {
      ...player,
      coordinate: nextCoordinate,
      stepsRemaining: player.stepsRemaining - 1,
    };

    addLog(
      logEntry.playerMoved({
        playerName: player.name,
        coordinate: nextCoordinate,
        direction,
      }),
    );

    const pod = findPod({ pods, coordinateKey });
    if (pod && pod.state !== PodState.disabled) {
      updatedPlayer = takePodDamage({ player: updatedPlayer, pod });
      if (pod.state === PodState.idle) {
        pods = activatePod({ pods, podId: pod.id });
      }
    }

    const item = itemsMap.get(coordinateKey);
    if (item?.trigger === Trigger.pickup) {
      updatedPlayer = pickUpItem({ player: updatedPlayer, item });
      itemsMap = removeItem({ itemsMap, coordinateKey });
    }

    const movedGame: GameState = {
      ...game,
      players: replacePlayer({ players: game.players, updatedPlayer }),
      pods,
      itemsMap,
    };

    if (movedGame.players.every((p) => p.healthPoints <= 0)) {
      set({ game: finishGame({ game: movedGame }) });
      addLog(logEntry.allPlayersEliminated());
      return;
    }

    if (coordinateKey === getCoordinateKey(game.shelterCoordinate)) {
      set({ game: finishGame({ game: movedGame, winner: player }) });
      addLog(logEntry.playerReachedShelter({ playerName: player.name }));
      return;
    }

    set({ game: movedGame });
  },

  consumeItem: ({ itemId, coordinate }) => {
    const { game } = get();
    const player = getCurrentPlayer(game);
    const item = player?.inventory.find(({ id }) => id === itemId);
    if (!player || !item) return;
    if (!isItemUseAllowed({ game, player, item, coordinate })) return;

    const handler = effectHandler[item.effect.type] as (
      ctx: EffectContext,
    ) => EffectResult;
    const { playerUpdate, gameUpdate, log } = handler({
      effect: item.effect,
      game,
      player,
      coordinate,
    });

    const updatedPlayer: Player = {
      ...player,
      ...playerUpdate,
      inventory: player.inventory.filter((i) => i.id !== item.id),
    };

    set({
      game: {
        ...game,
        ...gameUpdate,
        players: replacePlayer({ players: game.players, updatedPlayer }),
      },
      selectedItem: null,
    });
    if (log) addLog(log);
  },

  finishTurn: () => {
    const { game } = get();
    const player = getCurrentPlayer(game);
    if (!player) return;

    const updatedPlayer: Player = { ...player, die: 0, stepsRemaining: 0 };

    set({
      game: {
        ...game,
        stage: TurnStage.start,
        pods: tickPods(game.pods),
        players: replacePlayer({ players: game.players, updatedPlayer }),
        currentPlayerIndex: getNextPlayerIndex(game),
      },
      selectedItem: null,
    });
  },

  selectedItem: null,
  setSelectedItem: (selectedItem) => set({ selectedItem }),
}));

export default useGameStore;
