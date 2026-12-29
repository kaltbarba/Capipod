# CapiPOD

A multiplayer board game for 2–4 players. Get to the shelter before everyone else to win.

**[Play it here →](https://capipod.vercel.app)**

## Screenshots

![Lobby](docs/lobby.png)

![Board](docs/board.png)

## How to play

- Add 2–4 players, give each one a name and a color, then hit Start.
- <img src="https://raw.githubusercontent.com/kaltbarba/Capipod/main/src/assets/die.svg" width="16" height="16" /> Roll the die at the start of your turn to see how many steps you get.
- Move with the arrow keys, one cell at a time.
- <img src="https://raw.githubusercontent.com/kaltbarba/Capipod/main/src/assets/pod.svg" width="16" height="16" /> Pods are hidden around the board. Stepping onto one activates it and deals <img src="https://raw.githubusercontent.com/kaltbarba/Capipod/main/src/assets/damage.svg" width="16" height="16" /> damage. It stays active for a set number of <img src="https://raw.githubusercontent.com/kaltbarba/Capipod/main/src/assets/duration.svg" width="16" height="16" /> turns, counting every player's turn, and hurts anyone who steps onto it.
- <img src="https://raw.githubusercontent.com/kaltbarba/Capipod/main/src/assets/heart.svg" width="16" height="16" /> You start with 5 HP. Hit 0 and you're out.
- Items you walk over get picked up automatically:
  - <img src="https://raw.githubusercontent.com/kaltbarba/Capipod/main/src/assets/potion.svg" width="16" height="16" /> **Health Potion** — heals 1 HP
  - <img src="https://raw.githubusercontent.com/kaltbarba/Capipod/main/src/assets/rock.svg" width="16" height="16" /> **Rock** — activates a nearby pod (within 2 cells)
  - <img src="https://raw.githubusercontent.com/kaltbarba/Capipod/main/src/assets/holo.svg" width="16" height="16" /> **Holo Card** — shows where all pods are
- <img src="https://raw.githubusercontent.com/kaltbarba/Capipod/main/src/assets/shelter.svg" width="16" height="16" /> First player to reach the shelter wins.

Hit the **?** button on the lobby screen to see all the rules in-game.

![Rules](docs/rules.png)

## Built with

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev)
- [Zustand](https://zustand-demo.pmnd.rs)
- [Tailwind CSS v4](https://tailwindcss.com)
- [Radix UI](https://www.radix-ui.com)
- [Vitest](https://vitest.dev) + [Testing Library](https://testing-library.com)

## Inspiration

Based on the Capitol infiltration sequence from *The Hunger Games: Mockingjay Part 2*, where a squad navigates a city rigged with deadly pods to reach President Snow's mansion. The turn-based structure was inspired by *Mario Party*.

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
