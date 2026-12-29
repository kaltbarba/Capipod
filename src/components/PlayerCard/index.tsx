import { useMemo } from "react";

import type { Player } from "@types";
import { ItemCategory, TurnStage } from "@types";

import HeartIcon from "../../assets/heart.svg?react";
import PotionIcon from "../../assets/potion.svg?react";
import RockIcon from "../../assets/rock.svg?react";
import HoloIcon from "../../assets/holo.svg?react";
import PortratIcon from "../../assets/portrait.svg?react";
import ItemButton from "@components/ItemButton";

import { useGameStore } from "@store";
import { getMessage } from "@/messages";

export default function PlayerCard({ player }: { player: Player }) {
  const { players, currentPlayerIndex, stage } = useGameStore(
    (state) => state.game,
  );
  const { consumeItem, setSelectedItem } = useGameStore();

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

  const areItemsDisabled =
    stage === TurnStage.end || !isPlayerTurn || player.healthPoints <= 0;

  return (
    <div
      aria-label={`${player.name}${player.healthPoints <= 0 ? ", eliminated" : isPlayerTurn ? ", your turn" : ""}`}
      aria-current={isPlayerTurn ? "true" : undefined}
      className={[
        "h-fit flex flex-col bg-surface-element m-2 py-1 px-3 gap-2",
        player.healthPoints <= 0
          ? "opacity-30 grayscale"
          : !isPlayerTurn
            ? "opacity-60"
            : "border-2",
      ].join(" ")}
      style={isPlayerTurn ? { borderColor: player.color } : undefined}
    >
      <div className="flex flex-row items-center gap-2">
        <div
          className="flex items-center justify-center border border-border rounded w-8 h-8 shrink-0"
          style={{ backgroundColor: player.color }}
        >
          <PortratIcon aria-hidden="true" width="18" height="18" className="inline" />
        </div>
        <div className="flex flex-col">
          <span className="text-content font-medium text-sm leading-tight">
            {player.name}
          </span>
          <div className="flex flex-row">
            <span className="sr-only">Health: {player.healthPoints}</span>
            {Array.from({ length: player.healthPoints }, (_, i) => (
              <HeartIcon key={i} aria-hidden="true" width="16" height="16" className="inline" />
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-row flex-1 gap-1 justify-center items-center">
        <ItemButton
          quantity={potionItems.length}
          iconComponent={PotionIcon}
          isDisabled={areItemsDisabled}
          label={getMessage("potionItem")}
          description={getMessage("potionItemDescription")}
          onClick={() =>
            potionItems.length &&
            consumeItem({ itemId: potionItems[potionItems.length - 1].id })
          }
        />

        <ItemButton
          quantity={rockItems.length}
          iconComponent={RockIcon}
          isDisabled={areItemsDisabled}
          label={getMessage("rockItem")}
          description={getMessage("rockItemDescription")}
          onClick={() =>
            rockItems.length && setSelectedItem(rockItems[rockItems.length - 1])
          }
        />

        <ItemButton
          quantity={holoItems.length}
          iconComponent={HoloIcon}
          isDisabled={areItemsDisabled}
          label={getMessage("holoItem")}
          description={getMessage("holoItemDescription")}
          onClick={() =>
            holoItems.length &&
            consumeItem({ itemId: holoItems[holoItems.length - 1].id })
          }
        />
      </div>
    </div>
  );
}
