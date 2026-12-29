import { create } from "zustand";

import { BOARD_SIZE, SHELTER_COORDINATE } from "@/constants";
import buildings from "@/data/buildings";
import { consumeItem } from "@/game/consumeItem";
import { createGame } from "@/game/createGame";
import { finishTurn } from "@/game/finishTurn";
import { getCurrentPlayer, replacePlayer } from "@/game/players";
import { activatePod, findPod } from "@/game/pods";
import { rollDie } from "@/game/rollDie";

import logStore from "../logStore";

import {
  getCoordinateKey,
  getNextCoordinate,
  isCellWalkable,
  logEntry,
} from "@utils";

import {
  Direction,
  TurnStage,
  Trigger,
  PodState,
  type Coordinate,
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
  winnerId: null,
  boardSize: BOARD_SIZE,
  shelterCoordinate: SHELTER_COORDINATE,
  buildings: [],
  pods: [],
  podsRevealed: false,
  items: [],
};

function addLog(log: LogEntry) {
  logStore.getState().addLog(log);
}

function disableAllPods(pods: Pod[]): Pod[] {
  return pods.map((pod) => ({
    ...pod,
    state: PodState.disabled,
    activeTurnsRemaining: 0,
    duration: 0,
  }));
}

function finishGame({
  game,
  winnerId,
}: {
  game: GameState;
  winnerId: GameState["winnerId"];
}): GameState {
  return {
    ...game,
    stage: TurnStage.end,
    winnerId,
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
    buildings: game.buildings,
  });
}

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
    const { boardSize, shelterCoordinate } = emptyGame;

    set({
      game: {
        ...emptyGame,
        ...createGame({
          playerConfigs,
          boardSize,
          shelterCoordinate,
          buildings,
        }),
        buildings,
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
    const { game, logs } = rollDie({ game: get().game });
    set({ game });
    logs.forEach(addLog);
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
    let { pods, items } = game;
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

    const item = items.find(
      ({ coordinate }) => getCoordinateKey(coordinate) === coordinateKey,
    );
    if (item?.trigger === Trigger.pickup) {
      updatedPlayer = pickUpItem({ player: updatedPlayer, item });
      items = items.filter(({ id }) => id !== item.id);
    }

    const movedGame: GameState = {
      ...game,
      players: replacePlayer({ players: game.players, updatedPlayer }),
      pods,
      items,
    };

    if (movedGame.players.every((p) => p.healthPoints <= 0)) {
      set({ game: finishGame({ game: movedGame, winnerId: null }) });
      addLog(logEntry.allPlayersEliminated());
      return;
    }

    if (coordinateKey === getCoordinateKey(game.shelterCoordinate)) {
      set({ game: finishGame({ game: movedGame, winnerId: player.id }) });
      addLog(logEntry.playerReachedShelter({ playerName: player.name }));
      return;
    }

    set({ game: movedGame });
  },

  consumeItem: ({ itemId, coordinate }) => {
    const { game, logs } = consumeItem({
      game: get().game,
      itemId,
      coordinate,
    });
    set({ game, selectedItem: null });
    logs.forEach(addLog);
  },

  finishTurn: () => {
    const { game, logs } = finishTurn(get().game);
    set({ game, selectedItem: null });
    logs.forEach(addLog);
  },

  selectedItem: null,
  setSelectedItem: (selectedItem) => set({ selectedItem }),
}));

export default useGameStore;
