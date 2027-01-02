import type { ButtonHTMLAttributes, FC, ReactNode, SVGProps } from "react";

export type Coordinate = {
  x: number;
  y: number;
};

export type CoordinateKey = `${number},${number}`;

type StringEnum<T extends string> = { [K in T]: K };

export type PodState = "idle" | "active" | "disabled";
export const PodState: StringEnum<PodState> = {
  idle: "idle",
  active: "active",
  disabled: "disabled",
};

export type Direction = "up" | "down" | "left" | "right";
export const Direction: StringEnum<Direction> = {
  up: "up",
  down: "down",
  right: "right",
  left: "left",
};

export type TurnStage = "start" | "moving" | "end";
export const TurnStage: StringEnum<TurnStage> = {
  start: "start",
  moving: "moving",
  end: "end",
};

export type Trigger = "auto" | "pickup";
export const Trigger: StringEnum<Trigger> = {
  auto: "auto",
  pickup: "pickup",
};

export type ItemCategory = "potion" | "rock" | "holo";
export const ItemCategory: StringEnum<ItemCategory> = {
  potion: "potion",
  rock: "rock",
  holo: "holo",
};

export type EffectType = "heal" | "activatePod" | "revealPods";
export const EffectType: StringEnum<EffectType> = {
  heal: "heal",
  activatePod: "activatePod",
  revealPods: "revealPods",
};

export type Effect =
  | { type: typeof EffectType.heal; amount: number }
  | { type: typeof EffectType.activatePod; range: number }
  | { type: typeof EffectType.revealPods };

export type LogEntry = {
  timestamp: number;
  message: string;
};

export type GameItem = {
  id: string;
  name: string;
  category: ItemCategory;
  coordinate: Coordinate;
  trigger: Trigger;
  effect: Effect;
};

export type Building = {
  coordinates: Coordinate[];
};

export type Pod = {
  id: string | number;
  name: string;
  coordinate: Coordinate;
  state: PodState;
  damage: number;
  duration: number;
  activeTurnsRemaining: number;
};

export type PodConfig = {
  name: string;
  damage: number;
  duration: number;
};

export type ItemConfig = Omit<GameItem, "coordinate" | "id">;

export type PlayerConfig = {
  name: string;
  color: `#${string}`;
};

export type Player = {
  id: string;
  name: string;
  healthPoints: number;
  inventory: GameItem[];
  coordinate: Coordinate;
  die: number;
  stepsRemaining: number;
  color: `#${string}`;
};

export type GameState = {
  players: Player[];
  currentPlayerIndex: number;
  stage: TurnStage;
  winnerId: Player["id"] | null;
  boardSize: number;
  shelterCoordinate: Coordinate;
  buildings: Building[];
  pods: Pod[];
  podsRevealed: boolean;
  items: GameItem[];
};

export type RoomMember = PlayerConfig & {
  token: string;
};

export type Room = {
  code: string;
  hostToken: RoomMember["token"];
  members: RoomMember[];
  game: GameState | null;
  logs: LogEntry[];
};

export type RoomError =
  | "invalidName"
  | "invalidColor"
  | "colorTaken"
  | "roomFull"
  | "gameStarted"
  | "notHost"
  | "hostNotRemovable"
  | "memberNotFound"
  | "notEnoughPlayers";
export const RoomError: StringEnum<RoomError> = {
  invalidName: "invalidName",
  invalidColor: "invalidColor",
  colorTaken: "colorTaken",
  roomFull: "roomFull",
  gameStarted: "gameStarted",
  notHost: "notHost",
  hostNotRemovable: "hostNotRemovable",
  memberNotFound: "memberNotFound",
  notEnoughPlayers: "notEnoughPlayers",
};

export type RoomResult =
  | { room: Room; error: null }
  | { room: null; error: RoomError };

export type GameActionResult = {
  game: GameState;
  logs: LogEntry[];
};

export type EffectResult = {
  playerUpdate?: Partial<Player>;
  gameUpdate?: Partial<Pick<GameState, "pods" | "podsRevealed">>;
  log?: LogEntry;
};

export type ConsumeItemParams = {
  itemId: string;
  coordinate?: Coordinate;
};

export interface GameStore {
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

export interface LogState {
  logs: LogEntry[];
  addLog: (log: LogEntry) => void;
  clearLogs: () => void;
}

export type MessageValue =
  | ReactNode
  | ((args: Record<string, ReactNode>) => ReactNode);

export type ButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "disabled"
> & {
  isDisabled?: boolean;
};

export type CellProps = {
  coordinate: Coordinate;
  player?: Player;
  pod?: Pod;
  item?: GameItem;
  buildingsMap: ReadonlyMap<CoordinateKey, Building>;
  isShelter: boolean;
  isCurrentPlayer: boolean;
  isThrowable: boolean;
  onClick: () => void;
};

export type MoveArrowsProps = {
  coordinate: Coordinate;
  boardSize: number;
  directions: Direction[];
  onMove: (direction: Direction) => void;
};

export type ItemButtonProps = {
  quantity: number;
  isDisabled: boolean;
  onClick: () => void;
  iconComponent: FC<SVGProps<SVGSVGElement>>;
  label: ReactNode;
  description: ReactNode;
};
