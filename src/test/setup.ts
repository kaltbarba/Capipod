import "@testing-library/jest-dom";
import { beforeEach } from "vitest";
import logStore from "../store/logStore";
import gameStore from "../store/gameStore";

beforeEach(() => {
  logStore.setState(logStore.getInitialState());
  gameStore.setState(gameStore.getInitialState());
});
