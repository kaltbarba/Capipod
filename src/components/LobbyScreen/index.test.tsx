import { describe, it, expect, vi } from "vitest";
import { screen, fireEvent } from "@testing-library/react";
import LobbyScreen from ".";
import { getMessageString } from "@/messages";
import { renderWithProviders } from "@test";

function addPlayer(name: string) {
  fireEvent.click(screen.getByText(getMessageString("addPlayer")));
  fireEvent.change(screen.getByLabelText(getMessageString("playerNameLabel")), { target: { value: name } });
  fireEvent.click(screen.getByRole("button", { name: /confirm/i }));
}

describe("<LobbyScreen />", () => {
  it("renders title", () => {
    renderWithProviders(<LobbyScreen onStart={vi.fn()} />);

    expect(screen.getByText(getMessageString("appName"))).toBeInTheDocument();
  });

  it("shows error when start game clicked with fewer than 2 players", () => {
    renderWithProviders(<LobbyScreen onStart={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: /start game/i }));

    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("add player button opens the setup dialog", () => {
    renderWithProviders(<LobbyScreen onStart={vi.fn()} />);

    fireEvent.click(screen.getByText(getMessageString("addPlayer")));

    expect(screen.getByText(getMessageString("playerSetup", { number: 1 }))).toBeInTheDocument();
  });

  it("added player appears in the list", () => {
    renderWithProviders(<LobbyScreen onStart={vi.fn()} />);

    addPlayer("Kenny");

    expect(screen.getByText("Kenny")).toBeInTheDocument();
  });

  it("start game button is always enabled", () => {
    renderWithProviders(<LobbyScreen onStart={vi.fn()} />);

    expect(screen.getByRole("button", { name: /start game/i })).not.toHaveAttribute("aria-disabled");
  });

  it("hides add player button when max players reached", () => {
    renderWithProviders(<LobbyScreen onStart={vi.fn()} />);

    addPlayer("Player 1");
    addPlayer("Player 2");
    addPlayer("Player 3");
    addPlayer("Player 4");

    expect(screen.queryByText(getMessageString("addPlayer"))).not.toBeInTheDocument();
  });

  it("removes a player when remove button is clicked", () => {
    renderWithProviders(<LobbyScreen onStart={vi.fn()} />);

    addPlayer("Kenny");
    fireEvent.click(screen.getByRole("button", { name: /remove/i }));

    expect(screen.queryByText("Kenny")).not.toBeInTheDocument();
  });

  it("calls onStart with configured players", () => {
    const onStart = vi.fn();
    renderWithProviders(<LobbyScreen onStart={onStart} />);

    addPlayer("Kenny");
    addPlayer("Andres");
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));

    expect(onStart).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ name: "Kenny" }),
        expect.objectContaining({ name: "Andres" }),
      ]),
    );
  });
});
