import { type ReactNode } from "react";

type MessageValue =
  | ReactNode
  | ((args: Record<string, ReactNode>) => ReactNode);

export const messages = {
  appName: "CapiPOD",

  addPlayer: "+ Add Player",
  removePlayer: "Remove",
  startGame: "Start Game",
  minPlayersRequired: "You need at least 2 players to start.",
  playerSetup: ({ number }: Record<string, ReactNode>) =>
    `Player ${number} Setup`,

  howToPlay: "How to Play",
  rulesButton: "?",

  objective: "Objective",
  objectiveDescription: "Be the first to reach the shelter to win.",

  movement: "Movement",
  movementDescription:
    "Roll the die at the start of your turn to get your step count.",
  arrowsDescription: "Use arrow keys to move one cell at a time.",

  health: "Health",
  healthDescription:
    "Each player starts with 5 HP. Reaching 0 eliminates you from the game.",

  pods: "Pods",
  podsDescription: ({
    damageIcon,
    durationIcon,
  }: Record<string, ReactNode>) => (
    <>
      Stepping onto a pod activates it and deals {damageIcon} damage. It stays
      active for {durationIcon} turns, counting every player's turn, and hurts
      anyone who steps onto it.
    </>
  ),

  items: "Items",
  itemsOnBoard: "Items on the board appear as",
  itemsOnBoardSuffix: "Walk over them to pick them up.",
  potionItem: "Health Potion",
  potionItemDescription: "Heals 1 HP",
  rockItem: "Rock",
  rockItemDescription: "Activates a pod within range (2 cells)",
  holoItem: "Holo Card",
  holoItemDescription: "Reveals all pods on the board",

  playerNameRequired: "Please enter a name before confirming.",
  playerNameLabel: "Name",
  playerNamePlaceholder: "Enter your name",
  playerColorLabel: "Color",
  confirm: "Confirm",

  damageLabel: "Damage",
  durationLabel: "Duration",

  board: "Game Board",
  gameLog: "Game Log",
  playerStatus: "Player Status",
  currentTurn: "Current Turn",
  noMessages: "No messages",

  gameEndedWithWinner: ({ name }: Record<string, ReactNode>) =>
    `${name} reached the shelter and won the game`,
  gameEndedAllPlayersEliminated: "All players were eliminated",
  playAgain: "Play Again",

  stepsRemaining: ({ steps }: Record<string, ReactNode>) =>
    `${steps} steps remaining`,
  lastStep: "Last step",
  moveBlocked: "Blocked",
  cellShelter: "Shelter",
  cellItem: "Item",
  cellPod: "Pod",
  cellActivePod: "Active pod",
  canMove: ({ directions }: Record<string, ReactNode>) =>
    `Can move: ${directions}`,
  noMovesAvailable: "No moves available",
  rollDie: "Roll the die to start your turn",
  finishTurn: "Finish turn",
} satisfies Record<string, MessageValue>;

export function getMessage(
  key: keyof typeof messages,
  args?: Record<string, ReactNode>,
): string | ReactNode {
  const message = messages[key];
  if (typeof message === "function") {
    return message(args || {});
  }

  return message;
}

export function getMessageString(
  ...args: Parameters<typeof getMessage>
): string {
  return getMessage(...args) as string;
}
