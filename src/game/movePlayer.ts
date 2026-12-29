import {
  getCoordinateKey,
  getNextCoordinate,
  isCellWalkable,
  logEntry,
} from "@utils";
import {
  PodState,
  Trigger,
  TurnStage,
  type Coordinate,
  type Direction,
  type GameActionResult,
  type GameState,
  type LogEntry,
  type Player,
  type Pod,
} from "@types";
import { getCurrentPlayer, replacePlayer } from "./players";
import { activatePod, findPod } from "./pods";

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

function takePodDamage({ player, pod }: { player: Player; pod: Pod }): {
  player: Player;
  logs: LogEntry[];
} {
  const healthPoints = player.healthPoints - pod.damage;
  const logs = [
    logEntry.podActivated({ playerName: player.name, podName: pod.name }),
    logEntry.podDamagedPlayer({
      playerName: player.name,
      podDamage: pod.damage,
      podName: pod.name,
    }),
  ];

  if (healthPoints <= 0) {
    return {
      player: { ...player, healthPoints, stepsRemaining: 0 },
      logs: [...logs, logEntry.playerEliminated({ playerName: player.name })],
    };
  }

  return { player: { ...player, healthPoints }, logs };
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

export function movePlayer({
  game,
  direction,
}: {
  game: GameState;
  direction: Direction;
}): GameActionResult {
  const player = getCurrentPlayer(game);
  if (!player) return { game, logs: [] };

  const nextCoordinate = getNextCoordinate({
    coordinate: player.coordinate,
    direction,
  });
  if (!isMovingAllowed({ game, player, nextCoordinate }))
    return { game, logs: [] };

  const coordinateKey = getCoordinateKey(nextCoordinate);
  const logs = [
    logEntry.playerMoved({
      playerName: player.name,
      coordinate: nextCoordinate,
      direction,
    }),
  ];
  let { pods, items } = game;
  let updatedPlayer: Player = {
    ...player,
    coordinate: nextCoordinate,
    stepsRemaining: player.stepsRemaining - 1,
  };

  const pod = findPod({ pods, coordinateKey });
  if (pod && pod.state !== PodState.disabled) {
    const damageResult = takePodDamage({ player: updatedPlayer, pod });
    updatedPlayer = damageResult.player;
    logs.push(...damageResult.logs);
    if (pod.state === PodState.idle) {
      pods = activatePod({ pods, podId: pod.id });
    }
  }

  const item = items.find(
    ({ coordinate }) => getCoordinateKey(coordinate) === coordinateKey,
  );
  if (item?.trigger === Trigger.pickup) {
    updatedPlayer = {
      ...updatedPlayer,
      inventory: [...updatedPlayer.inventory, item],
    };
    items = items.filter(({ id }) => id !== item.id);
    logs.push(
      logEntry.itemPickedUp({ playerName: player.name, itemName: item.name }),
    );
  }

  const movedGame: GameState = {
    ...game,
    players: replacePlayer({ players: game.players, updatedPlayer }),
    pods,
    items,
  };

  if (movedGame.players.every(({ healthPoints }) => healthPoints <= 0)) {
    return {
      game: finishGame({ game: movedGame, winnerId: null }),
      logs: [...logs, logEntry.allPlayersEliminated()],
    };
  }

  if (coordinateKey === getCoordinateKey(game.shelterCoordinate)) {
    return {
      game: finishGame({ game: movedGame, winnerId: player.id }),
      logs: [
        ...logs,
        logEntry.playerReachedShelter({ playerName: player.name }),
      ],
    };
  }

  return { game: movedGame, logs };
}
