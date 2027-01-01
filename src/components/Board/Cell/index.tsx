import { isPodVisible } from "@/game/pods";
import { getCoordinateKey, getNextCoordinate } from "@utils";
import { Direction, PodState, type CellProps } from "@types";

import PodTooltip from "../PodTooltip";

import PortraitIcon from "../../../assets/portrait.svg?react";
import ShelterIcon from "../../../assets/shelter.svg?react";
import DurationIcon from "../../../assets/duration.svg?react";
import ItemIcon from "../../../assets/item.svg?react";

export default function Cell({
  coordinate,
  player,
  pod,
  item,
  buildingsMap,
  podsRevealed,
  isShelter,
  isCurrentPlayer,
  isThrowable,
  onClick,
}: CellProps) {
  const building = buildingsMap.get(getCoordinateKey(coordinate));
  const visiblePod =
    pod && isPodVisible({ pod, podsRevealed }) ? pod : undefined;

  const getBorderColor = (direction: Direction) => {
    const neighbourKey = getCoordinateKey(
      getNextCoordinate({ coordinate, direction }),
    );
    return building && buildingsMap.get(neighbourKey) === building
      ? "transparent"
      : undefined;
  };

  return (
    <div
      style={{
        backgroundColor:
          player && player.healthPoints > 0 ? player.color : undefined,
        borderTopColor: getBorderColor(Direction.up),
        borderBottomColor: getBorderColor(Direction.down),
        borderLeftColor: getBorderColor(Direction.left),
        borderRightColor: getBorderColor(Direction.right),
      }}
      className={[
        "min-w-0 min-h-0 flex justify-center items-center board-cell relative",
        building ? "building" : "",
        isCurrentPlayer ? "current-player" : "",
        visiblePod?.state ?? "",
        isThrowable ? "selection-highlight cursor-pointer" : "",
      ].join(" ")}
      onClick={onClick}
    >
      {player ? (
        <PortraitIcon aria-hidden="true" className="w-full h-full" />
      ) : null}

      {pod?.state === PodState.active && pod.activeTurnsRemaining > 0 ? (
        <DurationIcon aria-hidden="true" className="w-full h-full" />
      ) : null}

      {item ? <ItemIcon aria-hidden="true" className="w-full h-full" /> : null}

      {isShelter ? (
        <ShelterIcon aria-hidden="true" className="w-full h-full" />
      ) : null}

      {visiblePod ? <PodTooltip pod={visiblePod} /> : null}
    </div>
  );
}
