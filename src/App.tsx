import { useCallback, useEffect } from "react";
import Board from "@components/Board";
import Button from "@components/Button";
import Header from "@components/Header";
import LogSection from "@components/LogSection";
import TurnSection from "@components/TurnSection";
import LobbyScreen from "@components/LobbyScreen";

import PodsData from "./data/pods";
import { potionItem, rockItem, holoItem } from "./data/items";
import BuildingsData from "./data/buildings";

import { PodState, TurnStage } from "@types";
import { getMessage } from "@/messages";
import type { PlayerConfig } from "@types";

import { usePlayersStore, useBoardStore, useGameStore, useLogStore } from "@store";
import { getRandomBorderCoordinates, getRandomCoordinates } from "@utils";
import { getCoordinateKey } from "@utils";
import {
  INITIAL_HEALTH_POINTS,
  POTION_ITEMS_PER_PLAYER,
  ROCK_ITEMS_PER_PLAYER,
  HOLO_ITEMS_PER_PLAYER,
  POD_COPIES,
} from "./constants";

import "./App.scss";

function App() {
  const {
    setBuildings,
    setPods,
    setItems,
    size,
    buildingsMap,
    shelterCoordinate,
  } = useBoardStore();
  const { setPlayers } = usePlayersStore();
  const { stage, winner, gameStarted, startGame, reset } = useGameStore();

  useEffect(() => {
    setBuildings(BuildingsData);
  }, [setBuildings]);

  const onGameStart = useCallback(
    (playerConfig: PlayerConfig[]) => {
      const occupiedKeys = new Set(buildingsMap.keys());
      occupiedKeys.add(getCoordinateKey(shelterCoordinate));

      const playerStartCoordinates = getRandomBorderCoordinates({
        boardSize: size,
        totalPlayers: playerConfig.length,
        occupiedKeys,
      });

      playerStartCoordinates.forEach((coord) =>
        occupiedKeys.add(getCoordinateKey(coord)),
      );

      const allPodConfigs = Array.from({ length: POD_COPIES }, () => PodsData).flat();

      const podCoordinates = getRandomCoordinates({
        boardSize: size,
        totalElements: allPodConfigs.length,
        occupiedKeys,
      });

      setPlayers(
        playerConfig.map((config, i) => ({
          id: `player-${i + 1}`,
          name: config.name,
          color: config.color,
          healthPoints: INITIAL_HEALTH_POINTS,
          inventory: [],
          die: 0,
          stepsRemaining: 0,
          coordinate: playerStartCoordinates[i],
        })),
      );

      const pods = allPodConfigs.map((config, i) => ({
        id: `pod-${i + 1}`,
        name: config.name,
        damage: config.damage,
        duration: config.duration,
        state: PodState.idle,
        activeTurnsRemaining: 0,
        coordinate: podCoordinates[i],
      }));

      pods.forEach((pod) => occupiedKeys.add(getCoordinateKey(pod.coordinate)));

      const totalPlayers = playerConfig.length;
      const allItemConfigs = [
        ...Array(POTION_ITEMS_PER_PLAYER * totalPlayers).fill(potionItem),
        ...Array(ROCK_ITEMS_PER_PLAYER * totalPlayers).fill(rockItem),
        ...Array(HOLO_ITEMS_PER_PLAYER * totalPlayers).fill(holoItem),
      ];

      const itemCoordinates = getRandomCoordinates({
        boardSize: size,
        totalElements: allItemConfigs.length,
        occupiedKeys,
      });

      setPods(pods);
      setItems(
        allItemConfigs.map((config, i) => ({
          ...config,
          id: `item-${i + 1}`,
          coordinate: itemCoordinates[i],
        })),
      );

      startGame();
    },
    [
      buildingsMap,
      shelterCoordinate,
      size,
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
