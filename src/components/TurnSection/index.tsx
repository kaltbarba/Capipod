import DieIcon from "../../assets/die.svg?react";

import { usePlayersStore, useGameStore } from "@store";

export default function TurnSection() {
  const { currentPlayerIndex, winner } = useGameStore();
  const { players, rollDieForPlayer, finishPlayerTurn } = usePlayersStore();

  return (
    <section
      className="border-2 bg-surface flex flex-col justify-center items-center p-8"
      style={{ borderColor: players[currentPlayerIndex]?.color }}
    >
      <h2
        className="font-bold text-xl text-left w-full mb-1"
        style={{ color: players[currentPlayerIndex]?.color }}
      >
        {players[currentPlayerIndex]?.name}
      </h2>
      <p className="text-content/60 text-sm text-left w-full mb-4">
        {players[currentPlayerIndex]?.die
          ? `${players[currentPlayerIndex]?.stepsRemaining} steps remaining`
          : "Roll the die to start your turn"}
      </p>

      <button
        className={[
          "text-xl rounded mb-4",
          players[currentPlayerIndex]?.die ||
          players[currentPlayerIndex]?.stepsRemaining
            ? "disabled:opacity-30 disabled:cursor-not-allowed"
            : "cursor-pointer ",
        ].join(" ")}
        disabled={
          !!winner ||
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

      <button
        className={[
          "text-xl bg-button-danger font-semibold border-border px-8 py-4 rounded cursor-pointer w-full",
          !players[currentPlayerIndex]?.die ||
          !!players[currentPlayerIndex]?.stepsRemaining
            ? "disabled:opacity-30 disabled:cursor-not-allowed"
            : "cursor-pointer ",
        ].join(" ")}
        onClick={() => finishPlayerTurn(players[currentPlayerIndex])}
        disabled={
          !!winner ||
          !players[currentPlayerIndex]?.die ||
          !!players[currentPlayerIndex]?.stepsRemaining
        }
      >
        Finish turn
      </button>
    </section>
  );
}
