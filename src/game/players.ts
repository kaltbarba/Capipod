import type { GameState, Player } from "@types";

export function getCurrentPlayer({
  players,
  currentPlayerIndex,
}: GameState): Player | undefined {
  return players[currentPlayerIndex];
}

export function replacePlayer({
  players,
  updatedPlayer,
}: {
  players: Player[];
  updatedPlayer: Player;
}): Player[] {
  return players.map((p) => (p.id === updatedPlayer.id ? updatedPlayer : p));
}
