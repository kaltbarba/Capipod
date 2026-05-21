import { render } from "@testing-library/react";
import { Provider as TooltipProvider } from "@radix-ui/react-tooltip";
import type { ReactElement } from "react";

export function renderWithProviders(children: ReactElement) {
  return render(<TooltipProvider>{children}</TooltipProvider>);
}
