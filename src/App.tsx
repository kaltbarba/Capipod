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

import { Direction, PodState, TurnStage } from "@types";
import { getMessage } from "@/messages";
import type { PlayerConfig } from "@types";

import { usePlayersStore, useBoardStore, useGameStore, useLogStore } from "@store";
import { getRandomBorderCoordinates, getRandomCoordinates } from "@utils";
import { getCoordinateKey } from "@utils";

import "./App.scss";

const POTION_ITEMS_PER_PLAYER = 10;
const ROCK_ITEMS_PER_PLAYER = 15;
const HOLO_ITEMS_PER_PLAYER = 2;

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

      const allPodConfigs = [...PodsData, ...PodsData, ...PodsData];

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
          healthPoints: 5,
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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      const { players } = usePlayersStore.getState();
      const { currentPlayerIndex } = useGameStore.getState();
      const { movePlayer } = usePlayersStore.getState();
      const currentPlayer = players[currentPlayerIndex];

      switch (e.key) {
        case "ArrowUp":
          movePlayer({ player: currentPlayer, direction: Direction.up });
          e.preventDefault();
          break;
        case "ArrowDown":
          movePlayer({ player: currentPlayer, direction: Direction.down });
          e.preventDefault();
          break;
        case "ArrowLeft":
          movePlayer({ player: currentPlayer, direction: Direction.left });
          e.preventDefault();
          break;
        case "ArrowRight":
          movePlayer({ player: currentPlayer, direction: Direction.right });
          e.preventDefault();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (!gameStarted) {
    return <LobbyScreen onStart={onGameStart} />;
  }

  return (
    <div className="h-screen w-screen grid grid-rows-[auto_1fr] grid-cols-[1fr] bg-background">
      <Header />

      <div className="h-full grid grid-cols-[3fr_1fr] overflow-hidden">
        <div className="h-full overflow-hidden relative">
          <Board
            size={size}
            className={[
              "h-full overflow-hidden",
              stage === TurnStage.end ? "opacity-30" : "",
            ].join(" ")}
          />
          {stage === TurnStage.end ? (
            <section className="text-amber-300 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-surface-element p-20 border-2 border-border rounded flex flex-col items-center gap-6">
              <p className="text-3xl whitespace-nowrap">
                {winner
                  ? getMessage("gameEndedWithWinner", { name: winner.name })
                  : getMessage("gameEndedAllPlayersEliminated")}
              </p>
              <Button onClick={onRestart}>{getMessage("playAgain")}</Button>
            </section>
          ) : null}
        </div>

        <div className="h-full flex flex-col overflow-hidden">
          <TurnSection />
          <LogSection />
        </div>
      </div>
    </div>
  );
}

export default App;
