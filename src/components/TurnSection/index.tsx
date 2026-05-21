import DieIcon from "../../assets/die.svg?react";

import { TurnStage } from "@types";
import { usePlayersStore, useGameStore } from "@store";
import Button from "@components/Button";

export default function TurnSection() {
  const { currentPlayerIndex, stage } = useGameStore();
  const { players, rollDieForPlayer, finishPlayerTurn } = usePlayersStore();

  return (
    <section className="border-2 border-border bg-surface flex flex-col items-center p-6 gap-4">
      <h2 className="text-content font-medium text-lg text-left w-full">
        {players[currentPlayerIndex]?.name}'s turn -{" "}
        {players[currentPlayerIndex]?.die
          ? `${players[currentPlayerIndex]?.stepsRemaining} steps remainig`
          : "CLICK ON DIE!"}
      </h2>

      <button
        className={[
          "rounded",
          players[currentPlayerIndex]?.die ||
          players[currentPlayerIndex]?.stepsRemaining
            ? "disabled:opacity-30 disabled:cursor-not-allowed"
            : "cursor-pointer",
        ].join(" ")}
        disabled={
          stage === TurnStage.end ||
          !!(
            players[currentPlayerIndex]?.die ||
            players[currentPlayerIndex]?.stepsRemaining
          )
        }
        onClick={() =>
          !players[currentPlayerIndex]?.stepsRemaining &&
          rollDieForPlayer(players[currentPlayerIndex])
        }
      >
        <DieIcon
          className={[
            "w-30",
            players[currentPlayerIndex]?.die ? "opacity-70" : "",
          ].join(" ")}
        />
      </button>

      <Button
        className="w-full"
        onClick={() => finishPlayerTurn(players[currentPlayerIndex])}
        disabled={
          stage === TurnStage.end ||
          !players[currentPlayerIndex]?.die ||
          !!players[currentPlayerIndex]?.stepsRemaining
        }
      >
        Finish turn
      </Button>
    </section>
  );
}
