import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { screen, fireEvent } from "@testing-library/react";
import PodTooltip from ".";
import { activePod, idlePod } from "@fixtures";
import { renderWithProviders } from "@test";
import { getMessageString } from "@/messages";
import type { Pod } from "@types";

function openTooltip(pod: Pod) {
  renderWithProviders(<PodTooltip pod={pod} />);
  fireEvent.focus(screen.getByRole("button", { name: pod.name }));
  return screen.getByRole("tooltip");
}

describe("<PodTooltip />", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("is closed until the pod is focused", () => {
    renderWithProviders(<PodTooltip pod={idlePod} />);

    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("shows the name, damage and duration of a pod", () => {
    const tooltip = openTooltip(idlePod);

    expect(tooltip).toHaveTextContent(idlePod.name);
    expect(tooltip).toHaveTextContent(
      `${getMessageString("damageLabel")}: ${idlePod.damage}`,
    );
    expect(tooltip).toHaveTextContent(
      `${getMessageString("durationLabel")}: ${idlePod.duration}`,
    );
    expect(tooltip).not.toHaveTextContent(`/${idlePod.duration}`);
  });

  it("shows the turns remaining of an active pod", () => {
    const tooltip = openTooltip({ ...activePod, activeTurnsRemaining: 1 });

    expect(tooltip).toHaveTextContent(
      `${getMessageString("durationLabel")}: 1/${activePod.duration}`,
    );
  });
});
