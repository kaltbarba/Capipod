import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { getNextCoordinate, getCoordinateKey } from "@utils";

import {
  Direction,
  ItemCategory,
  PodState,
  TurnStage,
  type GameItem,
  type Coordinate,
  EffectType,
} from "@types";

import { useBoardStore, useGameStore, usePlayersStore } from "@store";
import { getMessage, getMessageString } from "@/messages";

import PortraitIcon from "../../assets/portrait.svg?react";
import ShelterIcon from "../../assets/shelter.svg?react";
import DamageIcon from "../../assets/damage.svg?react";
import DurationIcon from "../../assets/duration.svg?react";
import ItemIcon from "../../assets/item.svg?react";

import "./index.scss";

export default function Board({
  size,
  className = "",
}: {
  size: number;
  className: string;
}) {
  const { buildingsMap, podsMap, shelterCoordinate, itemsMap } =
    useBoardStore();
  const { podsRevealed, currentPlayerIndex, stage } = useGameStore();
  const {
    players,
    playersMap,
    selectedItem,
    consumeItem,
    setSelectedItem,
    movePlayer,
  } = usePlayersStore();

  const currentPlayerKey = useMemo(
    () =>
      players[currentPlayerIndex]
        ? getCoordinateKey(players[currentPlayerIndex].coordinate)
        : null,
    [currentPlayerIndex, players],
  );

  const directionBlocked = useMemo(() => {
    const blocked = new Set<Direction>();
    if (!players[currentPlayerIndex]) return blocked;

    const { coordinate } = players[currentPlayerIndex];
    for (const direction of [
      Direction.up,
      Direction.down,
      Direction.left,
      Direction.right,
    ]) {
      const next = getNextCoordinate({ coordinate, direction });
      if (
        next.x < 0 ||
        next.x >= size ||
        next.y < 0 ||
        next.y >= size ||
        buildingsMap.has(getCoordinateKey(next))
      ) {
        blocked.add(direction);
      }
    }
    return blocked;
  }, [players, currentPlayerIndex, size, buildingsMap]);

  const isSelectedItemThrowableAt = useMemo(() => {
    const highlightedCoordinates = new Map();

    if (!players.length || selectedItem?.effect.type !== EffectType.activatePod)
      return highlightedCoordinates;

    const { coordinate: currentPlayerCoordinate } = players[currentPlayerIndex];

    for (const direction of [
      Direction.up,
      Direction.down,
      Direction.left,
      Direction.right,
    ]) {
      for (let i = 1; i <= selectedItem.effect.range; i++) {
        const coordinate = getNextCoordinate({
          coordinate: currentPlayerCoordinate,
          direction,
          steps: i,
        });
        const key = getCoordinateKey(coordinate);
        if (buildingsMap.has(key)) break;
        highlightedCoordinates.set(key, true);
      }
    }

    return highlightedCoordinates;
  }, [players, selectedItem, currentPlayerIndex, buildingsMap]);

  const boardRef = useRef<HTMLDivElement>(null);
  const announceTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const [movementAnnouncement, setMovementAnnouncement] = useState("");
  const [boardFocused, setBoardFocused] = useState(false);

  useEffect(() => {
    if (stage === TurnStage.moving) boardRef.current?.focus();
  }, [stage]);

  const announce = useCallback((text: string) => {
    setMovementAnnouncement("");
    clearTimeout(announceTimerRef.current);
    announceTimerRef.current = setTimeout(
      () => setMovementAnnouncement(text),
      10,
    );
  }, []);

  const getMoveAnnouncement = useCallback(
    ({
      nextCoordinate,
      stepsAfterMove,
    }: {
      nextCoordinate: Coordinate;
      stepsAfterMove: number;
    }) => {
      const parts: string[] = [
        `Row ${nextCoordinate.y + 1}, column ${nextCoordinate.x + 1}`,
        stepsAfterMove > 0
          ? getMessageString("stepsRemaining", { steps: stepsAfterMove })
          : getMessageString("lastStep"),
      ];

      const nextKey = getCoordinateKey(nextCoordinate);
      if (
        nextCoordinate.x === shelterCoordinate.x &&
        nextCoordinate.y === shelterCoordinate.y
      ) {
        parts.push(getMessageString("cellShelter"));
      } else if (itemsMap.has(nextKey)) {
        parts.push(getMessageString("cellItem"));
      } else if (podsMap.has(nextKey)) {
        const pod = podsMap.get(nextKey);
        parts.push(
          getMessageString(
            pod?.state === PodState.active ? "cellActivePod" : "cellPod",
          ),
        );
      }

      const directionAvailable = [
        Direction.up,
        Direction.down,
        Direction.left,
        Direction.right,
      ].filter((d) => {
        const adj = getNextCoordinate({
          coordinate: nextCoordinate,
          direction: d,
        });
        return (
          adj.x >= 0 &&
          adj.x < size &&
          adj.y >= 0 &&
          adj.y < size &&
          !buildingsMap.has(getCoordinateKey(adj))
        );
      });

      parts.push(
        directionAvailable.length > 0
          ? getMessageString("canMove", {
              directions: directionAvailable.join(", "),
            })
          : getMessageString("noMovesAvailable"),
      );

      return parts.join(". ");
    },
    [shelterCoordinate, itemsMap, podsMap, buildingsMap, size],
  );

  const handleMove = useCallback(
    (direction: Direction) => {
      if (selectedItem) return;

      const currentPlayer = players[currentPlayerIndex];
      if (!currentPlayer) return;

      if (directionBlocked.has(direction)) {
        announce(getMessageString("moveBlocked"));
        return;
      }

      announce(
        getMoveAnnouncement({
          nextCoordinate: getNextCoordinate({
            coordinate: currentPlayer.coordinate,
            direction,
          }),
          stepsAfterMove: (currentPlayer.stepsRemaining ?? 1) - 1,
        }),
      );
      movePlayer({ player: currentPlayer, direction });
    },
    [
      selectedItem,
      players,
      currentPlayerIndex,
      directionBlocked,
      announce,
      getMoveAnnouncement,
      movePlayer,
    ],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const directionMap = {
        ArrowUp: Direction.up,
        ArrowDown: Direction.down,
        ArrowLeft: Direction.left,
        ArrowRight: Direction.right,
      };
      const direction = directionMap[e.key as keyof typeof directionMap];
      if (!direction) return;
      e.preventDefault();
      handleMove(direction);
    },
    [handleMove],
  );

  const getArrowButton = useCallback(
    (direction: Direction) => {
      if (directionBlocked.has(direction)) return null;

      const positionClass = {
        [Direction.up]: "left-1/2 -translate-x-1/2 -top-8",
        [Direction.down]: "left-1/2 -translate-x-1/2 -bottom-8",
        [Direction.left]: "top-1/2 -translate-y-1/2 -left-8",
        [Direction.right]: "top-1/2 -translate-y-1/2 -right-8",
      }[direction];

      const arrow = {
        [Direction.up]: <>&uarr;</>,
        [Direction.down]: <>&darr;</>,
        [Direction.left]: <>&larr;</>,
        [Direction.right]: <>&rarr;</>,
      }[direction];

      return (
        <button
          className={`move-arrow absolute ${positionClass} text-white text-xl font-bold cursor-pointer pointer-events-auto p-2`}
          aria-label={`Move ${direction}`}
          onClick={() => handleMove(direction)}
        >
          {arrow}
        </button>
      );
    },
    [directionBlocked, handleMove],
  );

  const onClickCell = useCallback(
    ({
      item,
      coordinate,
    }: {
      item: GameItem | null;
      coordinate: Coordinate;
    }) => {
      if (!item) return;

      consumeItem({
        item,
        player: players[currentPlayerIndex],
        coordinate,
      });
      setSelectedItem(null);
    },
    [consumeItem, currentPlayerIndex, players, setSelectedItem],
  );

  const currentPlayer = players[currentPlayerIndex];
  const showArrows =
    stage === TurnStage.moving &&
    (currentPlayer?.stepsRemaining ?? 0) > 0 &&
    !selectedItem;

  return (
    <div className={`relative board-container ${className}`}>
      <div aria-live="assertive" aria-atomic="true" className="sr-only">
        {movementAnnouncement}
      </div>
      {boardFocused && (
        <div className="absolute inset-0 ring-1 ring-inset ring-gray-500 pointer-events-none z-10" />
      )}
      <div
        ref={boardRef}
        role="application"
        tabIndex={0}
        aria-label={getMessageString("board")}
        onKeyDown={handleKeyDown}
        onFocus={() => setBoardFocused(true)}
        onBlur={() => setBoardFocused(false)}
        className="grid absolute inset-0 focus:outline-none"
        style={{
          gridTemplateColumns: `repeat(${size}, 1fr)`,
          gridTemplateRows: `repeat(${size}, 1fr)`,
        }}
      >
        {Array.from({ length: size }, (_, y) =>
          Array.from({ length: size }, (_, x) => {
            // [REFACTOR]
            const pod = podsMap.get(`${x},${y}`);
            const building = buildingsMap.get(`${x},${y}`);
            const player = playersMap.get(`${x},${y}`);
            const item = itemsMap.get(`${x},${y}`);

            const podClass = pod
              ? pod.state !== PodState.idle || podsRevealed
                ? pod.state
                : ""
              : "";

            const internalBorder = building
              ? {
                  borderTopColor:
                    buildingsMap.get(`${x},${y - 1}`) === building
                      ? "transparent"
                      : undefined,
                  borderBottomColor:
                    buildingsMap.get(`${x},${y + 1}`) === building
                      ? "transparent"
                      : undefined,
                  borderLeftColor:
                    buildingsMap.get(`${x - 1},${y}`) === building
                      ? "transparent"
                      : undefined,
                  borderRightColor:
                    buildingsMap.get(`${x + 1},${y}`) === building
                      ? "transparent"
                      : undefined,
                }
              : {};

            const isPodTooltipVisible =
              pod && (pod.state !== PodState.idle || podsRevealed);

            return (
              <div
                key={`${x},${y}`}
                style={{
                  backgroundColor:
                    player && player.healthPoints > 0
                      ? player.color
                      : undefined,
                  ...internalBorder,
                }}
                className={[
                  "min-w-0 min-h-0 flex justify-center items-center board-cell relative",
                  building ? "building" : "",
                  currentPlayerKey === getCoordinateKey({ x, y })
                    ? "current-player"
                    : "",
                  podClass,
                  selectedItem?.category === ItemCategory.rock &&
                  isSelectedItemThrowableAt.has(getCoordinateKey({ x, y })) &&
                  !building
                    ? "selection-highlight cursor-pointer"
                    : "",
                ].join(" ")}
                onClick={() =>
                  onClickCell({ item: selectedItem, coordinate: { x, y } })
                }
              >
                {player && (
                  <PortraitIcon aria-hidden="true" className="w-full h-full" />
                )}

                {pod?.state === PodState.active &&
                  pod.activeTurnsRemaining > 0 && (
                    <DurationIcon
                      aria-hidden="true"
                      className="w-full h-full"
                    />
                  )}

                {item ? (
                  <ItemIcon aria-hidden="true" className="w-full h-full" />
                ) : null}

                {x === shelterCoordinate.x && y === shelterCoordinate.y && (
                  <ShelterIcon aria-hidden="true" className="w-full h-full" />
                )}

                {isPodTooltipVisible ? (
                  <Tooltip.Root>
                    <Tooltip.Trigger
                      className="absolute inset-0 cursor-[inherit]"
                      aria-label={pod.name}
                      tabIndex={-1}
                    />
                    <Tooltip.Portal>
                      <Tooltip.Content
                        side="top"
                        sideOffset={6}
                        className="bg-background border border-border rounded px-3 py-2 text-content text-sm z-50 shadow-lg"
                      >
                        <p className="font-semibold mb-1">{pod.name}</p>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1">
                            <DamageIcon className="w-6 h-6" />
                            <span>
                              {getMessage("damageLabel")}: {pod.damage}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <DurationIcon className="w-6 h-6" />
                            <span>
                              {getMessage("durationLabel")}:{" "}
                              {pod.state === PodState.active
                                ? `${pod.activeTurnsRemaining}/${pod.duration}`
                                : pod.duration}
                            </span>
                          </div>
                        </div>
                      </Tooltip.Content>
                    </Tooltip.Portal>
                  </Tooltip.Root>
                ) : null}
              </div>
            );
          }),
        )}
      </div>

      {showArrows && currentPlayer && (
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute"
            style={{
              left: `calc(${currentPlayer.coordinate.x} / ${size} * 100%)`,
              top: `calc(${currentPlayer.coordinate.y} / ${size} * 100%)`,
              width: `calc(100% / ${size})`,
              height: `calc(100% / ${size})`,
            }}
          >
            {getArrowButton(Direction.up)}
            {getArrowButton(Direction.down)}
            {getArrowButton(Direction.left)}
            {getArrowButton(Direction.right)}
          </div>
        </div>
      )}
    </div>
  );
}
