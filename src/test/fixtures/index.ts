import type {
  Pod,
  Player,
  GameItem,
  GameState,
  Building,
  LogEntry,
  Room,
  RoomMember,
} from "../../types";
import {
  PodState,
  ItemCategory,
  EffectType,
  Trigger,
  TurnStage,
} from "../../types";

export const idlePod: Pod = {
  id: "pod-1",
  name: "Test Pod",
  coordinate: { x: 1, y: 1 },
  damage: 1,
  duration: 3,
  activeTurnsRemaining: 0,
  state: PodState.idle,
};

export const activePod: Pod = {
  id: "pod-2",
  name: "Active Pod",
  coordinate: { x: 2, y: 2 },
  damage: 2,
  duration: 3,
  activeTurnsRemaining: 3,
  state: PodState.active,
};

export const disabledPod: Pod = {
  id: "pod-3",
  name: "Disabled Pod",
  coordinate: { x: 3, y: 3 },
  damage: 1,
  duration: 0,
  activeTurnsRemaining: 0,
  state: PodState.disabled,
};

export const player: Player = {
  id: "player-1",
  name: "Kenny",
  healthPoints: 5,
  inventory: [],
  coordinate: { x: 0, y: 0 },
  die: 0,
  stepsRemaining: 0,
  color: "#F44336",
};

export const secondPlayer: Player = {
  id: "player-2",
  name: "Andres",
  healthPoints: 5,
  inventory: [],
  coordinate: { x: 1, y: 0 },
  die: 0,
  stepsRemaining: 0,
  color: "#00BCD4",
};

export const potionItem: GameItem = {
  id: "potion-1",
  name: "Health Potion",
  category: ItemCategory.potion,
  trigger: Trigger.pickup,
  effect: { type: EffectType.heal, amount: 1 },
  coordinate: { x: 0, y: 1 },
};

export const rockItem: GameItem = {
  id: "rock-1",
  name: "Rock",
  category: ItemCategory.rock,
  trigger: Trigger.pickup,
  effect: { type: EffectType.activatePod, range: 2 },
  coordinate: { x: 1, y: 0 },
};

export const building: Building = {
  coordinates: [
    { x: 5, y: 5 },
    { x: 5, y: 6 },
  ],
};

export const emptyGame: GameState = {
  players: [],
  currentPlayerIndex: 0,
  stage: TurnStage.start,
  winnerId: null,
  boardSize: 7,
  shelterCoordinate: { x: 6, y: 6 },
  buildings: [],
  pods: [],
  podsRevealed: false,
  items: [],
};

export const host: RoomMember = {
  name: player.name,
  color: player.color,
  token: "host-token",
};

export const guest: RoomMember = {
  name: secondPlayer.name,
  color: secondPlayer.color,
  token: "guest-token",
};

export const lobbyRoom: Room = {
  code: "ABCDE",
  hostToken: host.token,
  members: [host, guest],
  game: null,
  logs: [],
};

export const logEntry: LogEntry = {
  timestamp: Date.parse("2026-01-01T00:00:00Z"),
  message: "Test log message",
};
