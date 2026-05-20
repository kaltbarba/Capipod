import type { ItemConfig } from "../types";
import { EffectType, ItemCategory, Trigger } from "../types";

export const potionItem: ItemConfig = {
  name: "Health Potion",
  category: ItemCategory.potion,
  trigger: Trigger.pickup,
  effect: { type: EffectType.heal, amount: 1 },
};

export const rockItem: ItemConfig = {
  name: "Rock",
  category: ItemCategory.rock,
  trigger: Trigger.pickup,
  effect: { type: EffectType.activatePod, range: 2 },
};

export const holoItem: ItemConfig = {
  name: "Holo Card",
  category: ItemCategory.holo,
  trigger: Trigger.pickup,
  effect: { type: EffectType.revealPods },
};
