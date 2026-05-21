import DieIcon from "../../assets/die.svg?react";

import { TurnStage } from "@types";
import { usePlayersStore, useGameStore } from "@store";
import Button from "@components/Button";
import { getMessage } from "@/messages";

export default function TurnSection() {
  const { currentPlayerIndex, stage } = useGameStore();
  const { players, rollDieForPlayer, finishPlayerTurn } = usePlayersStore();

  const currentPlayer = players[currentPlayerIndex];

  return (
    <section
      className="border-2 bg-surface flex flex-col justify-center items-center p-8"
      style={{ borderColor: currentPlayer?.color }}
    >
      <h2
        className="font-bold text-xl text-left w-full mb-1"
        style={{ color: currentPlayer?.color }}
      >
        {currentPlayer?.name}
      </h2>
      <p className="text-content/60 text-sm text-left w-full mb-4">
        {currentPlayer?.die
          ? getMessage("stepsRemaining", { steps: currentPlayer?.stepsRemaining })
          : getMessage("rollDie")}
      </p>

      <button
        className={[
          "rounded mb-4",
          currentPlayer?.die || currentPlayer?.stepsRemaining
            ? "disabled:opacity-30 disabled:cursor-not-allowed"
            : "cursor-pointer",
        ].join(" ")}
        disabled={
          stage === TurnStage.end ||
          !!(currentPlayer?.die || currentPlayer?.stepsRemaining)
        }
        onClick={() =>
          !currentPlayer?.stepsRemaining && rollDieForPlayer(currentPlayer)
        }
      >
        <DieIcon
          className={["w-30", currentPlayer?.die ? "opacity-70" : ""].join(" ")}
        />
      </button>

      <Button
        className="w-full"
        onClick={() => finishPlayerTurn(currentPlayer)}
        disabled={
          stage === TurnStage.end ||
          !currentPlayer?.die ||
          !!currentPlayer?.stepsRemaining
        }
      >
        {getMessage("finishTurn")}
      </Button>
    </section>
  );
}
