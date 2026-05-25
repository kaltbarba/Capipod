import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import TurnSection from ".";
import { usePlayersStore, useGameStore } from "../../store";
import { player } from "../../test/fixtures";
import { getMessageString } from "@/messages";
import { TurnStage } from "@types";

function isAriaDisabled(el: HTMLElement) {
  return el.getAttribute("aria-disabled") === "true";
}

describe("<TurnSection />", () => {
  it("Shows roll die message when player has not rolled yet", () => {
    usePlayersStore.getState().setPlayers([player]);

    render(<TurnSection />);

    expect(screen.getByText(`${player.name}`)).toBeInTheDocument();
    expect(screen.getByText(getMessageString("rollDie"))).toBeInTheDocument();
  });

  it("Shows number of steps remaining and disabled finish turn and roll die after rolling", () => {
    usePlayersStore.getState().setPlayers([player]);
    render(<TurnSection />);
    expect(isAriaDisabled(screen.getAllByRole("button")[0])).toBe(false);
    expect(
      isAriaDisabled(screen.getByText(getMessageString("finishTurn"))),
    ).toBe(true);

    fireEvent.click(screen.getAllByRole("button")[0]);
    expect(
      screen.getByText(
        getMessageString("stepsRemaining", {
          steps: usePlayersStore.getState().players[0].stepsRemaining,
        }),
      ),
    ).toBeInTheDocument();
    expect(isAriaDisabled(screen.getAllByRole("button")[0])).toBe(true);
    expect(
      isAriaDisabled(screen.getByText(getMessageString("finishTurn"))),
    ).toBe(true);
  });

  it("Enables finish turn after using all remainig steps", () => {
    usePlayersStore
      .getState()
      .setPlayers([{ ...player, die: 6, stepsRemaining: 0 }]);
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
    usePlayersStore
      .getState()
      .setPlayers([{ ...player, die: 4, stepsRemaining: 2 }]);
    render(<TurnSection />);

    expect(
      screen.getByText(getMessageString("stepsRemaining", { steps: 2 })),
    ).toBeInTheDocument();
  });

  it("shows the current player based on currentPlayerIndex", () => {
    const secondPlayer = {
      ...player,
      id: "player-2",
      name: "Andres",
      color: "#00BCD4",
    };
    usePlayersStore.getState().setPlayers([player, secondPlayer]);
    useGameStore.setState({ currentPlayerIndex: 1 });

    render(<TurnSection />);

    expect(screen.getByText(secondPlayer.name)).toBeInTheDocument();
    expect(screen.queryByText(player.name)).not.toBeInTheDocument();
  });

  it("disables both buttons when stage is end", () => {
    usePlayersStore
      .getState()
      .setPlayers([{ ...player, die: 6, stepsRemaining: 0 }]);
    useGameStore.setState({ stage: TurnStage.end });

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
