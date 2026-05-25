import { useState } from "react";
import Button from "../Button";
import PlayerSetupDialog from "../PlayerSetupDialog";
import RulesDialog from "../RulesDialog";
import type { PlayerConfig } from "@types";
import { getMessage, getMessageString } from "@/messages";
import { MAX_PLAYERS, MIN_PLAYERS, PLAYER_COLORS } from "@/constants";

export default function LobbyScreen({
  onStart,
}: {
  onStart: (players: PlayerConfig[]) => void;
}) {
  const [players, setPlayers] = useState<PlayerConfig[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isMinPlayersErrorVisible, setIsMinPlayersErrorVisible] =
    useState(false);

  const takenColors = players.map((p) => p.color);
  const availableColors = PLAYER_COLORS.filter((c) => !takenColors.includes(c));

  function handlePlayerAdded(config: PlayerConfig) {
    setPlayers((prev) => [...prev, config]);
    setIsDialogOpen(false);
  }

  function removePlayer(index: number) {
    setPlayers((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <main className="h-screen w-screen flex flex-col items-center justify-center bg-background gap-10">
      <h1 className="text-5xl font-bold text-content">
        {getMessage("appName")}
      </h1>

      <section className="flex flex-col items-center gap-4 w-72">
        <ul className="w-full flex flex-col gap-2">
          {players.map((player, i) => (
            <li
              key={i}
              className="flex items-center justify-between bg-surface-element border border-border rounded px-4 py-2"
            >
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: player.color }}
                />
                <span className="text-content font-medium">{player.name}</span>
              </div>
              <button
                aria-label={`${getMessageString("removePlayer")} ${player.name}`}
                onClick={() => removePlayer(i)}
                className="text-gray-400 hover:text-red-400 transition-colors cursor-pointer text-sm"
              >
                {getMessage("removePlayer")}
              </button>
            </li>
          ))}
        </ul>

        {players.length < MAX_PLAYERS && (
          <button
            onClick={() => setIsDialogOpen(true)}
            className="w-full py-2 border border-dashed border-border text-gray-400 hover:text-content hover:border-content rounded transition-colors cursor-pointer"
          >
            {getMessage("addPlayer")}
          </button>
        )}
      </section>

      <div className="flex flex-col items-center gap-2">
        <Button
          onClick={() => {
            if (players.length < MIN_PLAYERS) {
              setIsMinPlayersErrorVisible(true);
              return;
            }
            onStart(players);
          }}
        >
          {getMessage("startGame")}
        </Button>
        {isMinPlayersErrorVisible && (
          <p role="alert" className="text-red-400 text-sm">
            {getMessage("minPlayersRequired")}
          </p>
        )}
      </div>

      <RulesDialog />

      <PlayerSetupDialog
        key={String(isDialogOpen)}
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        title={getMessage("playerSetup", { number: players.length + 1 })}
        colors={availableColors}
        onSubmit={handlePlayerAdded}
      />
    </main>
  );
}
