import { useMemo } from "react";

import type { Player } from "@types";
import { ItemCategory } from "@types";

import HeartIcon from "../../assets/heart.svg?react";
import PotionIcon from "../../assets/potion.svg?react";
import RockIcon from "../../assets/rock.svg?react";
import HoloIcon from "../../assets/holo.svg?react";
import PortratIcon from "../../assets/portrait.svg?react";
import ItemButton from "../ItemButton";

import { usePlayersStore, useGameStore } from "@store";

export default function PlayerCard({ player }: { player: Player }) {
  const { consumeItem, setSelectedItem, players } = usePlayersStore();
  const { currentPlayerIndex, winner } = useGameStore();

  const potionItems = useMemo(
    () =>
      player.inventory.filter((item) => item.category === ItemCategory.potion),
    [player.inventory],
  );

  const rockItems = useMemo(
    () =>
      player.inventory.filter((item) => item.category === ItemCategory.rock),
    [player.inventory],
  );

  const holoItems = useMemo(
    () =>
      player.inventory.filter((item) => item.category === ItemCategory.holo),
    [player.inventory],
  );

  const isPlayerTurn = useMemo(
    () => player.id === players[currentPlayerIndex]?.id,
    [currentPlayerIndex, player.id, players],
  );

  return (
    <div
      key={player.name}
      className={[
        "h-fit flex flex-col bg-surface-element border-2 border-border py-2 px-4",
        player.healthPoints <= 0
          ? "opacity-30 grayscale"
          : !isPlayerTurn
            ? "opacity-50"
            : "",
      ].join(" ")}
      style={{ borderColor: player.color }}
    >
      <div className="flex flex-row items-center mb-2">
        <div
          className="flex items-center justify-center border border-border rounded w-10 h-10 mr-2"
          style={{ backgroundColor: player.color }}
        >
          <PortratIcon width="24" height="24" className="inline" />
        </div>

        <div className="flex flex-col">
          <span className="text-content font-medium">{player.name}</span>
          <div className="flex flex-row">
            {Array.from({ length: player.healthPoints }, (_, i) => (
              <HeartIcon key={i} width="16" height="16" className="inline" />
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-row">
        <ItemButton
          quantity={potionItems.length}
          iconComponent={PotionIcon}
          disabled={Boolean(winner || !isPlayerTurn)}
          label="Health Potion"
          description="Heals 1 HP"
          onClick={() =>
            potionItems.length &&
            consumeItem({ item: potionItems[potionItems.length - 1], player })
          }
        />

        <ItemButton
          quantity={rockItems.length}
          iconComponent={RockIcon}
          disabled={Boolean(winner || !isPlayerTurn)}
          label="Rock"
          description="Activates a pod within range (2 cells)"
          onClick={() =>
            rockItems.length && setSelectedItem(rockItems[rockItems.length - 1])
          }
        />

        <ItemButton
          quantity={holoItems.length}
          iconComponent={HoloIcon}
          disabled={Boolean(winner || !isPlayerTurn)}
          label="Holo Card"
          description="Reveals all pods on the board"
          onClick={() =>
            holoItems.length &&
            consumeItem({ item: holoItems[holoItems.length - 1], player })
          }
        />

        <button className="w-14 h-8 border border-border bg-secondary-800 mr-2 flex justify-center items-center relative cursor-pointer"></button>
      </div>
    </div>
  );
}
