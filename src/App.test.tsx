import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import App from "./App";
import { usePlayersStore, useBoardStore, useGameStore } from "@store";
import { player } from "@fixtures";
import { TurnStage } from "@types";
import { renderWithProviders } from "@test";
import { getMessageString } from "@/messages";

describe("<App />", () => {
  it("renders lobby on initial load", () => {
    render(<App />);

    expect(screen.getByText("Start Game")).toBeInTheDocument();
    expect(screen.getByText("+ Add Player")).toBeInTheDocument();
  });

  it("initializes buildings data on mount", () => {
    render(<App />);

    expect(useBoardStore.getState().buildingsMap.size).toBeGreaterThan(0);
  });

  it("moves current player down on ArrowDown", () => {
    useGameStore.setState({ gameStarted: true, stage: TurnStage.moving });
    usePlayersStore.getState().setPlayers([{ ...player, stepsRemaining: 3 }]);

    renderWithProviders(<App />);

    fireEvent.keyDown(screen.getByRole("application"), { key: "ArrowDown" });

    expect(usePlayersStore.getState().players[0].coordinate.y).toBe(1);
  });

  it("moves current player right on ArrowRight", () => {
    useGameStore.setState({ gameStarted: true, stage: TurnStage.moving });
    usePlayersStore.getState().setPlayers([{ ...player, stepsRemaining: 3 }]);

    renderWithProviders(<App />);

    fireEvent.keyDown(screen.getByRole("application"), { key: "ArrowRight" });

    expect(usePlayersStore.getState().players[0].coordinate.x).toBe(1);
  });

  it("moves current player up on ArrowUp", () => {
    useGameStore.setState({ gameStarted: true, stage: TurnStage.moving });
    usePlayersStore
      .getState()
      .setPlayers([
        { ...player, coordinate: { x: 0, y: 1 }, stepsRemaining: 3 },
      ]);

    renderWithProviders(<App />);

    fireEvent.keyDown(screen.getByRole("application"), { key: "ArrowUp" });

    expect(usePlayersStore.getState().players[0].coordinate.y).toBe(0);
  });

  it("moves current player left on ArrowLeft", () => {
    useGameStore.setState({ gameStarted: true, stage: TurnStage.moving });
    usePlayersStore
      .getState()
      .setPlayers([
        { ...player, coordinate: { x: 1, y: 0 }, stepsRemaining: 3 },
      ]);

    renderWithProviders(<App />);

    fireEvent.keyDown(screen.getByRole("application"), { key: "ArrowLeft" });

    expect(usePlayersStore.getState().players[0].coordinate.x).toBe(0);
  });

  it("shows winner overlay when there is a winner", () => {
    useGameStore.setState({
      gameStarted: true,
      stage: TurnStage.end,
      winner: player,
    });

    render(<App />);

    expect(
      screen.getByText(getMessageString("gameEndedWithWinner", { name: player.name })),
    ).toBeInTheDocument();
  });

  it("shows elimination overlay when all players are eliminated", () => {
    useGameStore.setState({ gameStarted: true, stage: TurnStage.end });

    render(<App />);

    expect(screen.getByText(getMessageString("gameEndedAllPlayersEliminated"))).toBeInTheDocument();
  });

  it("shows Play Again button in the game-over overlay", () => {
    useGameStore.setState({ gameStarted: true, stage: TurnStage.end });

    render(<App />);

    expect(
      screen.getByRole("button", { name: /play again/i }),
    ).toBeInTheDocument();
  });

  it("clicking Play Again resets stage and winner", () => {
    useGameStore.setState({
      gameStarted: true,
      stage: TurnStage.end,
      winner: player,
    });
    usePlayersStore.setState({ players: [player] });

    renderWithProviders(<App />);

    fireEvent.click(screen.getByRole("button", { name: /play again/i }));

    expect(useGameStore.getState().stage).toBe(TurnStage.start);
    expect(useGameStore.getState().winner).toBeUndefined();
  });

  it("does not show winner overlay without a winner", () => {
    useGameStore.setState({ gameStarted: true });

    render(<App />);

    expect(
      screen.queryByText(/reached the shelter and won the game/),
    ).not.toBeInTheDocument();
  });

  it("places pods and items on game start", () => {
    renderWithProviders(<App />);

    const addPlayer = (name: string) => {
      fireEvent.click(screen.getByText("+ Add Player"));
      fireEvent.change(screen.getByLabelText("Name"), {
        target: { value: name },
      });
      fireEvent.click(screen.getByText("Confirm"));
    };

    addPlayer("Kenny");
    addPlayer("Andres");
    fireEvent.click(screen.getByText("Start Game"));

    expect(useBoardStore.getState().podsMap.size).toBeGreaterThan(0);
    expect(useBoardStore.getState().itemsMap.size).toBeGreaterThan(0);
  });
});
