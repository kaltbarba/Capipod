import { useCallback, useEffect } from "react";
import Board from "@components/Board";
import Button from "@components/Button";
import Header from "@components/Header";
import LogSection from "@components/LogSection";
import TurnSection from "@components/TurnSection";
import LobbyScreen from "@components/LobbyScreen";

import BuildingsData from "./data/buildings";

import { TurnStage } from "@types";
import { getMessage } from "@/messages";
import { createGame } from "@/game/createGame";
import type { PlayerConfig } from "@types";

import { usePlayersStore, useBoardStore, useGameStore, useLogStore } from "@store";

import "./App.scss";

function App() {
  const {
    setBuildings,
    setPods,
    setItems,
    size,
    buildings,
    shelterCoordinate,
  } = useBoardStore();
  const { setPlayers } = usePlayersStore();
  const { stage, winner, gameStarted, startGame, reset } = useGameStore();

  useEffect(() => {
    setBuildings(BuildingsData);
  }, [setBuildings]);

  const onGameStart = useCallback(
    (playerConfigs: PlayerConfig[]) => {
      const { players, pods, items } = createGame({
        playerConfigs,
        boardSize: size,
        shelterCoordinate,
        buildings,
      });

      setPlayers(players);
      setPods(pods);
      setItems(items);
      startGame();
    },
    [
      size,
      shelterCoordinate,
      buildings,
      setPlayers,
      setPods,
      setItems,
      startGame,
    ],
  );

  const onRestart = useCallback(() => {
    const playerConfigs = usePlayersStore.getState().players.map((p) => ({
      name: p.name,
      color: p.color,
    }));
    useLogStore.getState().clearLogs();
    reset();
    onGameStart(playerConfigs);
  }, [reset, onGameStart]);


  if (!gameStarted) {
    return <LobbyScreen onStart={onGameStart} />;
  }

  return (
    <div className="h-screen w-screen grid grid-rows-[auto_1fr] grid-cols-[1fr] bg-background">
      <Header />

      <main className="h-full grid grid-cols-[3fr_1fr] gap-4 p-4 overflow-hidden">
        <div className="h-full overflow-hidden relative">
          <Board
            size={size}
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
              <Button onClick={onRestart}>{getMessage("playAgain")}</Button>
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
