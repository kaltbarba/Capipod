import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import TurnSection from ".";
import { usePlayersStore } from "../../store";
import { player } from "../../test/fixtures";

describe("<TurnSection />", () => {
  it("Shows roll die message when player has not rolled yet", () => {
    usePlayersStore.getState().setPlayers([player]);

    render(<TurnSection />);

    expect(screen.getByText(`${player.name}`)).toBeInTheDocument();
    expect(
      screen.getByText(`Roll the die to start your turn`),
    ).toBeInTheDocument();
  });

  it("Shows number of steps remaining and disabled finish turn and roll die after rolling", () => {
    usePlayersStore.getState().setPlayers([player]);
    render(<TurnSection />);
    expect(screen.getAllByRole("button")[0]).not.toBeDisabled();
    expect(screen.getByText("Finish turn")).toBeDisabled();

    fireEvent.click(screen.getAllByRole("button")[0]);
    expect(
      screen.getByText(
        `${usePlayersStore.getState().players[0].stepsRemaining} steps remaining`,
      ),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("button")[0]).toBeDisabled();
    expect(screen.getByText("Finish turn")).toBeDisabled();
  });

  it("Enables finish turn after using all remainig steps", () => {
    usePlayersStore
      .getState()
      .setPlayers([{ ...player, die: 6, stepsRemaining: 0 }]);
    render(<TurnSection />);

    expect(screen.getAllByRole("button")[0]).toBeDisabled();
    expect(screen.getByText("Finish turn")).not.toBeDisabled();

    fireEvent.click(screen.getByText("Finish turn"));
    expect(screen.getAllByRole("button")[0]).not.toBeDisabled();
    expect(screen.getByText("Finish turn")).toBeDisabled();
  });
});
