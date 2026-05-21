import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";

import ShelterIcon from "../../assets/shelter.svg?react";
import HeartIcon from "../../assets/heart.svg?react";
import PodIcon from "../../assets/pod.svg?react";
import DamageIcon from "../../assets/damage.svg?react";
import DurationIcon from "../../assets/duration.svg?react";
import PotionIcon from "../../assets/potion.svg?react";
import RockIcon from "../../assets/rock.svg?react";
import HoloIcon from "../../assets/holo.svg?react";
import DieIcon from "../../assets/die.svg?react";

function RuleRow({
  icon,
  text,
}: {
  icon: React.ReactNode;
  text: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-3 text-content text-sm">
      <span className="w-7 h-7 shrink-0 flex items-center justify-center">
        {icon}
      </span>
      <span>{text}</span>
    </li>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xs uppercase tracking-widest text-gray-500 font-semibold">
        {title}
      </h3>
      <ul className="flex flex-col gap-2">{children}</ul>
    </section>
  );
}

export default function RulesDialog() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <Dialog.Trigger asChild>
        <button className="w-8 h-8 rounded-full border border-border text-gray-400 hover:text-content hover:border-content transition-colors text-sm font-bold cursor-pointer">
          ?
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-surface-element border border-border rounded p-6 w-96 focus:outline-none flex flex-col gap-5"
        >
          <Dialog.Title className="text-content font-bold text-lg">
            How to Play
          </Dialog.Title>

          <Section title="Objective">
            <RuleRow
              icon={<ShelterIcon className="w-full h-full" />}
              text="Be the first to reach the shelter to win."
            />
          </Section>

          <Section title="Movement">
            <RuleRow
              icon={<DieIcon className="w-full h-full" />}
              text="Roll the die at the start of your turn to get your step count."
            />
            <RuleRow
              icon={
                <span className="text-xs text-gray-400 font-mono leading-none">
                  &uarr; &darr; &larr; &rarr;
                </span>
              }
              text="Use arrow keys to move one cell at a time."
            />
          </Section>

          <Section title="Health">
            <RuleRow
              icon={<HeartIcon className="w-full h-full" />}
              text="Each player starts with 5 HP. Reaching 0 eliminates you from the game."
            />
          </Section>

          <Section title="Pods">
            <RuleRow
              icon={<PodIcon className="w-full h-full" />}
              text={
                <span className="">
                  Active pods deal <DamageIcon className="w-4 h-4 inline" />{" "}
                  damage each turn they remain active for{" "}
                  <DurationIcon className="w-4 h-4 inline" /> turns.
                </span>
              }
            />
          </Section>

          <Section title="Items">
            <RuleRow
              icon={<PotionIcon className="w-full h-full" />}
              text="Health Potion — heals 1 HP when picked up."
            />
            <RuleRow
              icon={<RockIcon className="w-full h-full" />}
              text="Rock — throw it to activate pods within range."
            />
            <RuleRow
              icon={<HoloIcon className="w-full h-full" />}
              text="Holo Card — reveals all pod locations on the map."
            />
          </Section>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
