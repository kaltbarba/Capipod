import PlayerCard from "../PlayerCard";
import RulesDialog from "../RulesDialog";

import { useGameStore } from "@store";
import { getMessage, getMessageString } from "@/messages";

export default function Header() {
  const { players } = useGameStore((state) => state.game);

  return (
    <header className=" flex flex-row items-center gap-6 px-6 bg-surface border-b-2 border-border overflow-visible">
      <h1 className="font-bold text-2xl text-content shrink-0">
        {getMessage("appName")}
      </h1>
      <div
        role="region"
        aria-label={getMessageString("playerStatus")}
        style={{ gridTemplateColumns: `repeat(${players.length}, auto)` }}
        className="grid gap-x-4 h-full items-center overflow-visible"
      >
        {players.map((player) => (
          <PlayerCard key={player.name} player={player} />
        ))}
      </div>
      <div className="ml-auto shrink-0">
        <RulesDialog />
      </div>
    </header>
  );
}
