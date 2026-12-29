import { render } from "@testing-library/react";
import { Provider as TooltipProvider } from "@radix-ui/react-tooltip";
import type { ReactElement } from "react";
import { useGameStore } from "@store";
import type { GameState } from "@types";

export function renderWithProviders(children: ReactElement) {
  return render(<TooltipProvider>{children}</TooltipProvider>);
}

export function setGame(update: Partial<GameState>) {
  useGameStore.setState(({ game }) => ({ game: { ...game, ...update } }));
}
