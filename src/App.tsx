import Board from "@components/Board";
import Button from "@components/Button";
import Header from "@components/Header";
import LogSection from "@components/LogSection";
import TurnSection from "@components/TurnSection";
import LobbyScreen from "@components/LobbyScreen";

import { TurnStage } from "@types";
import { getMessage } from "@/messages";

import { useGameStore } from "@store";

import "./App.scss";

function App() {
  const { players, stage, winnerId, boardSize } = useGameStore(
    (state) => state.game,
  );
  const { gameStarted, startGame, restartGame } = useGameStore();

  const winner = players.find(({ id }) => id === winnerId);

  if (!gameStarted) {
    return <LobbyScreen onStart={startGame} />;
  }

  return (
    <div className="h-screen w-screen grid grid-rows-[auto_1fr] grid-cols-[1fr] bg-background">
      <Header />

      <main className="h-full grid grid-cols-[3fr_1fr] gap-4 p-4 overflow-hidden">
        <div className="h-full overflow-hidden relative">
          <Board
            size={boardSize}
            className={[
              "h-full overflow-hidden",
              stage === TurnStage.end ? "opacity-30" : "",
            ].join(" ")}
          />
          {stage === TurnStage.end ? (
            <section
              role="alert"
              className="text-amber-300 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-surface-element p-20 border-2 border-border rounded flex flex-col items-center gap-6"
            >
              <p className="text-3xl whitespace-nowrap">
                {winner
                  ? getMessage("gameEndedWithWinner", { name: winner.name })
                  : getMessage("gameEndedAllPlayersEliminated")}
              </p>
              <Button onClick={restartGame}>{getMessage("playAgain")}</Button>
            </section>
          ) : null}
        </div>

        <div className="h-full flex flex-col gap-4 overflow-hidden">
          <TurnSection />
          <LogSection />
        </div>
      </main>
    </div>
  );
}

export default App;
