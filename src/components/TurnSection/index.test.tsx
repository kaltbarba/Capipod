import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import TurnSection from ".";
import { useGameStore } from "../../store";
import { player, secondPlayer } from "../../test/fixtures";
import { setGame } from "@test";
import { getMessageString } from "@/messages";
import { TurnStage } from "@types";

function isAriaDisabled(el: HTMLElement) {
  return el.getAttribute("aria-disabled") === "true";
}

describe("<TurnSection />", () => {
  it("Shows roll die message when player has not rolled yet", () => {
    setGame({ players: [player] });

    render(<TurnSection />);

    expect(screen.getByText(`${player.name}`)).toBeInTheDocument();
    expect(screen.getByText(getMessageString("rollDie"))).toBeInTheDocument();
  });

  it("Shows number of steps remaining and disabled finish turn and roll die after rolling", () => {
    setGame({ players: [player] });
    render(<TurnSection />);
    expect(isAriaDisabled(screen.getAllByRole("button")[0])).toBe(false);
    expect(
      isAriaDisabled(screen.getByText(getMessageString("finishTurn"))),
    ).toBe(true);

    fireEvent.click(screen.getAllByRole("button")[0]);
    expect(
      screen.getByText(
        getMessageString("stepsRemaining", {
          steps: useGameStore.getState().game.players[0].stepsRemaining,
        }),
      ),
    ).toBeInTheDocument();
    expect(isAriaDisabled(screen.getAllByRole("button")[0])).toBe(true);
    expect(
      isAriaDisabled(screen.getByText(getMessageString("finishTurn"))),
    ).toBe(true);
  });

  it("Enables finish turn after using all remainig steps", () => {
    setGame({
      players: [{ ...player, die: 6, stepsRemaining: 0 }],
      stage: TurnStage.moving,
    });
    render(<TurnSection />);

    expect(isAriaDisabled(screen.getAllByRole("button")[0])).toBe(true);
    expect(
      isAriaDisabled(screen.getByText(getMessageString("finishTurn"))),
    ).toBe(false);

    fireEvent.click(screen.getByText(getMessageString("finishTurn")));
    expect(isAriaDisabled(screen.getAllByRole("button")[0])).toBe(false);
    expect(
      isAriaDisabled(screen.getByText(getMessageString("finishTurn"))),
    ).toBe(true);
  });

  it("shows steps remaining count when player has already rolled", () => {
    setGame({
      players: [{ ...player, die: 4, stepsRemaining: 2 }],
      stage: TurnStage.moving,
    });
    render(<TurnSection />);

    expect(
      screen.getByText(getMessageString("stepsRemaining", { steps: 2 })),
    ).toBeInTheDocument();
  });

  it("shows the current player based on currentPlayerIndex", () => {
    setGame({ players: [player, secondPlayer], currentPlayerIndex: 1 });

    render(<TurnSection />);

    expect(screen.getByText(secondPlayer.name)).toBeInTheDocument();
    expect(screen.queryByText(player.name)).not.toBeInTheDocument();
  });

  it("disables both buttons when stage is end", () => {
    setGame({
      players: [{ ...player, die: 6, stepsRemaining: 0 }],
      stage: TurnStage.end,
    });

    render(<TurnSection />);

    expect(
      isAriaDisabled(
        screen.getByRole("button", { name: getMessageString("rollDie") }),
      ),
    ).toBe(true);
    expect(
      isAriaDisabled(screen.getByText(getMessageString("finishTurn"))),
    ).toBe(true);
  });
});
