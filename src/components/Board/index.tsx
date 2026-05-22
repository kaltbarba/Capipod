import { useCallback, useMemo } from "react";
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
import { getMessage } from "@/messages";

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
  const { players, playersMap, selectedItem, consumeItem, setSelectedItem } =
    usePlayersStore();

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

  return (
    <div
      className={`grid board-container ${className}`}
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
                  player && player.healthPoints > 0 ? player.color : undefined,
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
              {player && <PortraitIcon className="w-full h-full" />}

              {pod?.state === PodState.active &&
                pod.activeTurnsRemaining > 0 && (
                  <DurationIcon className="w-full h-full" />
                )}

              {item ? <ItemIcon className="w-full h-full" /> : null}

              {x === shelterCoordinate.x && y === shelterCoordinate.y && (
                <ShelterIcon className="w-full h-full" />
              )}

              {currentPlayerKey === getCoordinateKey({ x, y }) &&
                stage === TurnStage.moving &&
                (player?.stepsRemaining ?? 0) > 0 && (
                  <>
                    {!directionBlocked.has(Direction.up) && (
                      <span className="move-arrow absolute left-1/2 -translate-x-1/2 -top-8 text-white text-xl font-bold">
                        &uarr;
                      </span>
                    )}
                    {!directionBlocked.has(Direction.down) && (
                      <span className="move-arrow absolute left-1/2 -translate-x-1/2 -bottom-8 text-white text-xl font-bold">
                        &darr;
                      </span>
                    )}
                    {!directionBlocked.has(Direction.left) && (
                      <span className="move-arrow absolute top-1/2 -translate-y-1/2 -left-8 text-white text-xl font-bold">
                        &larr;
                      </span>
                    )}
                    {!directionBlocked.has(Direction.right) && (
                      <span className="move-arrow absolute top-1/2 -translate-y-1/2 -right-8 text-white text-xl font-bold">
                        &rarr;
                      </span>
                    )}
                  </>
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
                          <DamageIcon className="w-4 h-4" />
                          <span>{getMessage("damageLabel")}: {pod.damage}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <DurationIcon className="w-4 h-4" />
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
  );
}
