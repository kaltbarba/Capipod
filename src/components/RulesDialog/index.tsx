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
import ItemIcon from "../../assets/item.svg?react";
import DieIcon from "../../assets/die.svg?react";

import { getMessage, getMessageString } from "@/messages";

function RuleRow({
  icon,
  text,
}: {
  icon: React.ReactNode;
  text: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-3 text-content text-sm">
      <span
        aria-hidden="true"
        className="w-7 h-7 shrink-0 flex items-center justify-center"
      >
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
  title: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xs uppercase tracking-widest text-gray-400 font-semibold">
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
        <button
          aria-label={getMessageString("howToPlay")}
          className="w-8 h-8 rounded-full border border-content text-gray-400 hover:text-content transition-colors text-sm font-bold cursor-pointer"
        >
          <span aria-hidden="true">?</span>
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-surface-element border border-border rounded p-6 w-96 focus:outline-none flex flex-col gap-5"
        >
          <Dialog.Title className="text-content font-bold text-lg">
            {getMessage("howToPlay")}
          </Dialog.Title>

          <Section title={getMessage("objective")}>
            <RuleRow
              icon={<ShelterIcon className="w-full h-full" />}
              text={getMessage("objectiveDescription")}
            />
          </Section>

          <Section title={getMessage("movement")}>
            <RuleRow
              icon={<DieIcon className="w-full h-full" />}
              text={getMessage("movementDescription")}
            />
            <RuleRow
              icon={
                <span className="text-xs text-gray-400 font-mono leading-none">
                  &uarr; &darr; &larr; &rarr;
                </span>
              }
              text={getMessage("arrowsDescription")}
            />
          </Section>

          <Section title={getMessage("health")}>
            <RuleRow
              icon={<HeartIcon className="w-full h-full" />}
              text={getMessage("healthDescription")}
            />
          </Section>

          <Section title={getMessage("pods")}>
            <RuleRow
              icon={<PodIcon className="w-full h-full" />}
              text={
                <span>
                  {getMessage("podsDescription", {
                    damageIcon: (
                      <DamageIcon
                        aria-hidden="true"
                        className="w-4 h-4 inline"
                      />
                    ),
                    durationIcon: (
                      <DurationIcon
                        aria-hidden="true"
                        className="w-4 h-4 inline"
                      />
                    ),
                  })}
                </span>
              }
            />
          </Section>

          <Section title={getMessage("items")}>
            <RuleRow
              icon={<ItemIcon className="w-full h-full" />}
              text={
                <>
                  {getMessage("itemsOnBoard")}{" "}
                  <ItemIcon aria-hidden="true" className="w-4 h-4 inline" /> —{" "}
                  {getMessage("itemsOnBoardSuffix")}
                </>
              }
            />
            <RuleRow
              icon={<PotionIcon className="w-full h-full" />}
              text={
                <>
                  {getMessage("potionItem")} —{" "}
                  {getMessage("potionItemDescription")}
                </>
              }
            />
            <RuleRow
              icon={<RockIcon className="w-full h-full" />}
              text={
                <>
                  {getMessage("rockItem")} — {getMessage("rockItemDescription")}
                </>
              }
            />
            <RuleRow
              icon={<HoloIcon className="w-full h-full" />}
              text={
                <>
                  {getMessage("holoItem")} — {getMessage("holoItemDescription")}
                </>
              }
            />
          </Section>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
