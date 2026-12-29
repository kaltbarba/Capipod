import { Direction, type MoveArrowsProps } from "@types";

const positionClasses = {
  [Direction.up]: "left-1/2 -translate-x-1/2 -top-8",
  [Direction.down]: "left-1/2 -translate-x-1/2 -bottom-8",
  [Direction.left]: "top-1/2 -translate-y-1/2 -left-8",
  [Direction.right]: "top-1/2 -translate-y-1/2 -right-8",
};

const arrows = {
  [Direction.up]: "↑",
  [Direction.down]: "↓",
  [Direction.left]: "←",
  [Direction.right]: "→",
};

export default function MoveArrows({
  coordinate,
  boardSize,
  directions,
  onMove,
}: MoveArrowsProps) {
  return (
    <div className="absolute inset-0 pointer-events-none">
      <div
        className="absolute"
        style={{
          left: `calc(${coordinate.x} / ${boardSize} * 100%)`,
          top: `calc(${coordinate.y} / ${boardSize} * 100%)`,
          width: `calc(100% / ${boardSize})`,
          height: `calc(100% / ${boardSize})`,
        }}
      >
        {directions.map((direction) => (
          <button
            key={direction}
            className={`move-arrow absolute ${positionClasses[direction]} text-white text-xl font-bold cursor-pointer pointer-events-auto p-2`}
            aria-label={`Move ${direction}`}
            onClick={() => onMove(direction)}
          >
            {arrows[direction]}
          </button>
        ))}
      </div>
    </div>
  );
}
