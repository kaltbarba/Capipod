import { create } from "zustand";

import { BOARD_SIZE, SHELTER_COORDINATE } from "@/constants";
import buildings from "@/data/buildings";
import { consumeItem } from "@/game/consumeItem";
import { createGame } from "@/game/createGame";
import { finishTurn } from "@/game/finishTurn";
import { movePlayer } from "@/game/movePlayer";
import { rollDie } from "@/game/rollDie";

import logStore from "../logStore";

import {
  TurnStage,
  type GameState,
  type GameStore,
  type LogEntry,
} from "@types";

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
    const { game, logs } = movePlayer({ game: get().game, direction });
    set({ game });
    logs.forEach(addLog);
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
