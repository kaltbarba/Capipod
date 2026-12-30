import DieIcon from "../../assets/die.svg?react";

import { getCurrentPlayer } from "@/game/players";
import { canFinishTurn, canRollDie } from "@/game/turnChecks";
import { useGameStore } from "@store";
import Button from "@components/Button";
import { getMessage, getMessageString } from "@/messages";

export default function TurnSection() {
  const { game, rollDie, finishTurn } = useGameStore();

  const currentPlayer = getCurrentPlayer(game);
  const isRollDisabled = !canRollDie(game);

  return (
    <section
      aria-label={getMessageString("currentTurn")}
      className="border-2 bg-surface flex flex-col justify-center items-center p-6 rounded"
      style={{ borderColor: currentPlayer?.color }}
    >
      <h2
        className="font-bold text-2xl text-left w-full mb-1"
        style={{ color: currentPlayer?.color }}
      >
        {currentPlayer?.name}
      </h2>
      <p
        id="turn-status"
        className="text-content/60 text-xs tracking-wide text-left w-full mb-4"
      >
        {currentPlayer?.die
          ? getMessage("stepsRemaining", {
              steps: currentPlayer?.stepsRemaining,
            })
          : getMessage("rollDie")}
      </p>

      <button
        className={[
          "rounded mb-4",
          isRollDisabled
            ? "aria-disabled:opacity-30 aria-disabled:cursor-not-allowed"
            : "cursor-pointer",
        ].join(" ")}
        aria-label={getMessageString("rollDie")}
        aria-describedby="turn-status"
        aria-disabled={isRollDisabled ? true : undefined}
        onClick={() => {
          if (isRollDisabled) return;
          rollDie();
        }}
      >
        <DieIcon
          aria-hidden="true"
          className={["w-30", currentPlayer?.die ? "opacity-70" : ""].join(" ")}
        />
      </button>

      <Button
        className="w-full"
        aria-describedby="turn-status"
        onClick={finishTurn}
        isDisabled={!canFinishTurn(game)}
      >
        {getMessage("finishTurn")}
      </Button>
    </section>
  );
}
