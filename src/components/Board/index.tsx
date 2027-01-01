import { useEffect, useMemo, useRef, useState } from "react";

import { hideIdlePods } from "@/game/hideIdlePods";
import { getCurrentPlayer } from "@/game/players";
import { getMessageString } from "@/messages";
import { useGameStore } from "@store";
import {
  getCoordinateKey,
  getThrowableCoordinateKeys,
  mapBuildingsByCoordinate,
  mapByCoordinate,
} from "@utils";
import {
  EffectType,
  TurnStage,
  type Coordinate,
  type CoordinateKey,
} from "@types";

import Cell from "./Cell";
import MoveArrows from "./MoveArrows";
import { useBoardMovement } from "./useBoardMovement";

import "./index.scss";

export default function Board({
  size,
  className = "",
}: {
  size: number;
  className: string;
}) {
  const { game, selectedItem, consumeItem } = useGameStore();
  const { players, items, buildings, stage } = game;
  const { announcement, directions, move, handleKeyDown } =
    useBoardMovement(size);

  const boardRef = useRef<HTMLDivElement>(null);
  const [boardFocused, setBoardFocused] = useState(false);

  useEffect(() => {
    if (stage === TurnStage.moving) boardRef.current?.focus();
  }, [stage]);

  const playersMap = useMemo(() => mapByCoordinate(players), [players]);
  const podsMap = useMemo(
    () => mapByCoordinate(hideIdlePods(game).pods),
    [game],
  );
  const itemsMap = useMemo(() => mapByCoordinate(items), [items]);
  const buildingsMap = useMemo(
    () => mapBuildingsByCoordinate(buildings),
    [buildings],
  );

  const currentPlayer = getCurrentPlayer(game);
  const currentPlayerKey =
    currentPlayer && getCoordinateKey(currentPlayer.coordinate);
  const shelterKey = getCoordinateKey(game.shelterCoordinate);
  const throwableCoordinateKeys =
    currentPlayer && selectedItem?.effect.type === EffectType.activatePod
      ? getThrowableCoordinateKeys({
          origin: currentPlayer.coordinate,
          range: selectedItem.effect.range,
          buildings,
        })
      : new Set<CoordinateKey>();

  const handleCellClick = (coordinate: Coordinate) => {
    if (selectedItem) consumeItem({ itemId: selectedItem.id, coordinate });
  };

  return (
    <div className={`relative board-container ${className}`}>
      <div aria-live="assertive" aria-atomic="true" className="sr-only">
        {announcement}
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
            const coordinate = { x, y };
            const key = getCoordinateKey(coordinate);

            return (
              <Cell
                key={key}
                coordinate={coordinate}
                player={playersMap.get(key)}
                pod={podsMap.get(key)}
                item={itemsMap.get(key)}
                buildingsMap={buildingsMap}
                isShelter={key === shelterKey}
                isCurrentPlayer={key === currentPlayerKey}
                isThrowable={throwableCoordinateKeys.has(key)}
                onClick={() => handleCellClick(coordinate)}
              />
            );
          }),
        )}
      </div>

      {currentPlayer && directions.length > 0 ? (
        <MoveArrows
          coordinate={currentPlayer.coordinate}
          boardSize={size}
          directions={directions}
          onMove={move}
        />
      ) : null}
    </div>
  );
}
