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
          className={[
            "w-14 h-8 border border-border bg-secondary-800 flex justify-center items-center relative aria-disabled:opacity-30 aria-disabled:cursor-not-allowed cursor-pointer",
          ].join(" ")}
          aria-label={label as string}
          aria-disabled={isDisabled ? true : undefined}
          onClick={(e) => {
            if (isDisabled) {
              e.preventDefault();
              return;
            }
            onClick();
          }}
        >
          {quantity > 0 ? (
            <>
              <Icon width="24" height="24" />
              <div className="absolute top-0 right-2 rounded-full bg-orange-600 text-sm w-4 h-4 inline-flex justify-center items-center">
                {quantity}
              </div>
            </>
          ) : null}
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          sideOffset={6}
          className="bg-background border border-border rounded px-3 py-2 text-content text-sm z-50 shadow-lg"
        >
          <p className="font-semibold">{label}</p>
          <p className="text-content/80">{description}</p>
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
