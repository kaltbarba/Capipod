import { describe, it, expect } from "vitest";
import { screen, fireEvent } from "@testing-library/react";
import PlayerCard from ".";
import { usePlayersStore, useGameStore } from "@store";
import { player, potionItem, rockItem } from "@fixtures";
import { renderWithProviders } from "@test";

describe("<PlayerCard />", () => {
  it("renders player name", () => {
    usePlayersStore.getState().setPlayers([player]);

    renderWithProviders(<PlayerCard player={player} />);

    expect(screen.getByText(player.name)).toBeInTheDocument();
  });

  it("shows card at full opacity when it's the player's turn", () => {
    usePlayersStore.getState().setPlayers([player]);

    const { container } = renderWithProviders(<PlayerCard player={player} />);

    expect(container.firstChild).not.toHaveClass("opacity-50");
  });

  it("dims card when it's not the player's turn", () => {
    const secondPlayer = { ...player, id: "player-2", name: "Andres" };
    usePlayersStore.getState().setPlayers([player, secondPlayer]);
    useGameStore.setState({ currentPlayerIndex: 1 });

    const { container } = renderWithProviders(<PlayerCard player={player} />);

    expect(container.firstChild).toHaveClass("opacity-60");
  });

  it("shows potion count when player has potions", () => {
    const playerWithPotion = { ...player, inventory: [potionItem] };
    usePlayersStore.getState().setPlayers([playerWithPotion]);

    renderWithProviders(<PlayerCard player={playerWithPotion} />);

    expect(screen.getByText("1")).toBeInTheDocument();
  });

  it("item buttons are disabled when it's not the player's turn", () => {
    const secondPlayer = { ...player, id: "player-2", name: "Andres" };
    usePlayersStore.getState().setPlayers([player, secondPlayer]);
    useGameStore.setState({ currentPlayerIndex: 1 });

    const playerWithItems = { ...player, inventory: [potionItem, rockItem] };
    renderWithProviders(<PlayerCard player={playerWithItems} />);

    const buttons = screen.getAllByRole("button");
    expect(buttons[0]).toHaveAttribute("aria-disabled", "true");
    expect(buttons[1]).toHaveAttribute("aria-disabled", "true");
  });

  it("item buttons are disabled when the current player is eliminated", () => {
    const eliminatedPlayer = {
      ...player,
      healthPoints: 0,
      inventory: [potionItem, rockItem],
    };
    usePlayersStore.getState().setPlayers([eliminatedPlayer]);

    renderWithProviders(<PlayerCard player={eliminatedPlayer} />);

    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(2);
    buttons.forEach((button) =>
      expect(button).toHaveAttribute("aria-disabled", "true"),
    );
  });

  it("consuming potion removes it from inventory", () => {
    const playerWithPotion = { ...player, inventory: [potionItem] };
    usePlayersStore.getState().setPlayers([playerWithPotion]);

    renderWithProviders(<PlayerCard player={playerWithPotion} />);

    fireEvent.click(screen.getAllByRole("button")[0]);
    expect(usePlayersStore.getState().players[0].inventory).toHaveLength(0);
  });

  it("clicking on rock sets it as selectedItem", () => {
    const playerWithRock = { ...player, inventory: [rockItem] };
    usePlayersStore.getState().setPlayers([playerWithRock]);

    renderWithProviders(<PlayerCard player={playerWithRock} />);

    fireEvent.click(screen.getAllByRole("button")[0]);
    expect(usePlayersStore.getState().selectedItem).toEqual(rockItem);
  });
});
