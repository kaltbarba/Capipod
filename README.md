# CapiPOD

A multiplayer board game for 2–4 players. Get to the shelter before everyone else to win.

**[Play it here →](https://capipod.vercel.app)**

## Screenshots

![Lobby](docs/lobby.png)

![Board](docs/board.png)

## How to play

- Add 2–4 players, give each one a name and a color, then hit Start.
- Roll the die at the start of your turn to see how many steps you get.
- Move with the arrow keys, one cell at a time.
- Pods are hidden around the board. If one gets activated, it deals damage every turn for a set number of turns.
- <img src="https://raw.githubusercontent.com/kaltbarba/Capipod/main/src/assets/heart.svg" width="16" height="16" /> You start with 5 HP. Hit 0 and you're out.
- Items you walk over get picked up automatically:
  - **Health Potion** — heals 1 HP
  - **Rock** — activates a nearby pod (within 2 cells)
  - **Holo Card** — shows where all pods are
- First player to reach the shelter wins.

Hit the **?** button on the lobby screen to see all the rules in-game.

![Rules](docs/rules.png)

## Built with

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev)
- [Zustand](https://zustand-demo.pmnd.rs)
- [Tailwind CSS v4](https://tailwindcss.com)
- [Radix UI](https://www.radix-ui.com)
- [Vitest](https://vitest.dev) + [Testing Library](https://testing-library.com)

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

```bash
npm test          # run tests
npm run coverage  # coverage report
npm run build     # production build
```
