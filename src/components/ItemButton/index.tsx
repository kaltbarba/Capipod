import type { FC, ReactNode, SVGProps } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";

type ItemButtonProps = {
  quantity: number;
  isDisabled: boolean;
  onClick: () => void;
  iconComponent: FC<SVGProps<SVGSVGElement>>;
  label: ReactNode;
  description: ReactNode;
};

export default function ItemButton({
  quantity,
  isDisabled,
  onClick,
  iconComponent,
  label,
  description,
}: ItemButtonProps) {
  const Icon = iconComponent;
  return (
    <Tooltip.Root open={quantity > 0 ? undefined : false}>
      <Tooltip.Trigger asChild>
        <button
          className="w-10 h-7 flex justify-center items-center relative aria-disabled:opacity-30 aria-disabled:cursor-not-allowed cursor-pointer"
          aria-label={quantity > 0 ? `${label} – ${quantity}` : undefined}
          aria-hidden={quantity === 0 ? "true" : undefined}
          aria-disabled={isDisabled ? true : undefined}
          onClick={(e) => {
            if (isDisabled) {
              e.preventDefault();
              return;
            }
            onClick();
          }}
        >
          {quantity > 0 && <Icon width="22" height="22" />}
          {quantity > 0 && (
            <div
              aria-hidden="true"
              className="absolute -top-1 right-0 rounded-full bg-orange-600 text-xs w-3.5 h-3.5 flex justify-center items-center font-medium leading-none"
            >
              {quantity}
            </div>
          )}
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          sideOffset={6}
          className="bg-background border border-border rounded px-3 py-2 text-content text-sm z-50 shadow-lg"
        >
          <div className="flex items-center gap-2 mb-1">
            <Icon width="22" height="22" />
            <p className="font-semibold">{label}</p>
          </div>
          <p className="text-content/80">{description}</p>
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
