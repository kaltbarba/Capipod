import { useMemo } from "react";

import type { Player } from "@types";
import { ItemCategory, TurnStage } from "@types";

import HeartIcon from "../../assets/heart.svg?react";
import PotionIcon from "../../assets/potion.svg?react";
import RockIcon from "../../assets/rock.svg?react";
import HoloIcon from "../../assets/holo.svg?react";
import PortratIcon from "../../assets/portrait.svg?react";
import ItemButton from "@components/ItemButton";

import { usePlayersStore, useGameStore } from "@store";
import { getMessage } from "@/messages";

export default function PlayerCard({ player }: { player: Player }) {
  const { consumeItem, setSelectedItem, players } = usePlayersStore();
  const { currentPlayerIndex, stage } = useGameStore();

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
            ? "opacity-60"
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

      <div className="grid grid-cols-3 gap-4">
        <ItemButton
          quantity={potionItems.length}
          iconComponent={PotionIcon}
          isDisabled={Boolean(stage === TurnStage.end || !isPlayerTurn)}
          label={getMessage("potionItem")}
          description={getMessage("potionItemDescription")}
          onClick={() =>
            potionItems.length &&
            consumeItem({ item: potionItems[potionItems.length - 1], player })
          }
        />

        <ItemButton
          quantity={rockItems.length}
          iconComponent={RockIcon}
          isDisabled={Boolean(stage === TurnStage.end || !isPlayerTurn)}
          label={getMessage("rockItem")}
          description={getMessage("rockItemDescription")}
          onClick={() =>
            rockItems.length && setSelectedItem(rockItems[rockItems.length - 1])
          }
        />

        <ItemButton
          quantity={holoItems.length}
          iconComponent={HoloIcon}
          isDisabled={Boolean(stage === TurnStage.end || !isPlayerTurn)}
          label={getMessage("holoItem")}
          description={getMessage("holoItemDescription")}
          onClick={() =>
            holoItems.length &&
            consumeItem({ item: holoItems[holoItems.length - 1], player })
          }
        />
      </div>
    </div>
  );
}
