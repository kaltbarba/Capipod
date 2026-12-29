import { getCoordinateKey, getThrowableCoordinateKeys, logEntry } from "@utils";
import {
  EffectType,
  PodState,
  type Coordinate,
  type Effect,
  type GameActionResult,
  type GameItem,
  type GameState,
  type LogEntry,
  type Player,
} from "@types";
import { getCurrentPlayer, replacePlayer } from "./players";
import { activatePod, findPod } from "./pods";

type EffectResult = {
  playerUpdate?: Partial<Player>;
  gameUpdate?: Partial<Pick<GameState, "pods" | "podsRevealed">>;
  log?: LogEntry;
};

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
    buildings: game.buildings,
  }).has(getCoordinateKey(coordinate));
}

function activatePodAt({
  game,
  player,
  coordinate,
}: {
  game: GameState;
  player: Player;
  coordinate?: Coordinate;
}): EffectResult {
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
}

function applyEffect({
  effect,
  game,
  player,
  coordinate,
}: {
  effect: Effect;
  game: GameState;
  player: Player;
  coordinate?: Coordinate;
}): EffectResult {
  switch (effect.type) {
    case EffectType.heal:
      return {
        playerUpdate: { healthPoints: player.healthPoints + effect.amount },
        log: logEntry.playerHealed({
          amount: effect.amount,
          playerName: player.name,
        }),
      };
    case EffectType.activatePod:
      return activatePodAt({ game, player, coordinate });
    case EffectType.revealPods:
      return {
        gameUpdate: { podsRevealed: true },
        log: logEntry.allPodsRevealed(),
      };
  }
}

export function consumeItem({
  game,
  itemId,
  coordinate,
}: {
  game: GameState;
  itemId: string;
  coordinate?: Coordinate;
}): GameActionResult {
  const player = getCurrentPlayer(game);
  const item = player?.inventory.find(({ id }) => id === itemId);
  if (
    !player ||
    !item ||
    !isItemUseAllowed({ game, player, item, coordinate })
  )
    return { game, logs: [] };

  const { playerUpdate, gameUpdate, log } = applyEffect({
    effect: item.effect,
    game,
    player,
    coordinate,
  });
  const updatedPlayer: Player = {
    ...player,
    ...playerUpdate,
    inventory: player.inventory.filter(({ id }) => id !== itemId),
  };

  return {
    game: {
      ...game,
      ...gameUpdate,
      players: replacePlayer({ players: game.players, updatedPlayer }),
    },
    logs: log ? [log] : [],
  };
}
