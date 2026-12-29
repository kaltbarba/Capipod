import * as Tooltip from "@radix-ui/react-tooltip";

import { PodState, type Pod } from "@types";
import { getMessage } from "@/messages";

import DamageIcon from "../../../assets/damage.svg?react";
import DurationIcon from "../../../assets/duration.svg?react";

export default function PodTooltip({ pod }: { pod: Pod }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        className="absolute inset-0 cursor-[inherit]"
        aria-label={pod.name}
        tabIndex={-1}
      />
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          sideOffset={6}
          className="bg-background border border-border rounded px-3 py-2 text-content text-sm z-50 shadow-lg"
        >
          <p className="font-semibold mb-1">{pod.name}</p>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1">
              <DamageIcon className="w-6 h-6" />
              <span>
                {getMessage("damageLabel")}: {pod.damage}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <DurationIcon className="w-6 h-6" />
              <span>
                {getMessage("durationLabel")}:{" "}
                {pod.state === PodState.active
                  ? `${pod.activeTurnsRemaining}/${pod.duration}`
                  : pod.duration}
              </span>
            </div>
          </div>
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
