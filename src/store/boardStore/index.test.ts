import { describe, it, expect } from "vitest";
import boardStore from ".";
import {
  idlePod,
  activePod,
  disabledPod,
  building,
  potionItem,
} from "../../test/fixtures";
import { getCoordinateKey } from "../../utils";
import { PodState } from "../../types";

describe("boardStore - buildings", () => {
  it("setBuildings sets buildingsMap", () => {
    expect(boardStore.getState().buildings.length).toBe(0);

    boardStore.getState().setBuildings([building]);
    expect(boardStore.getState().buildings.length).toBe(1);
    expect(
      boardStore
        .getState()
        .buildingsMap.get(getCoordinateKey(building.coordinates[0])),
    ).toBe(building);
  });
});

describe("boardStore - items", () => {
  it("setItems sets itemsMap", () => {
    expect(
      boardStore
        .getState()
        .itemsMap.has(getCoordinateKey(potionItem.coordinate)),
    ).toBe(false);

    boardStore.getState().setItems([potionItem]);
    expect(
      boardStore
        .getState()
        .itemsMap.get(getCoordinateKey(potionItem.coordinate)),
    ).toBe(potionItem);
  });

  it("removeItem", () => {
    boardStore.getState().setItems([potionItem]);

    boardStore.getState().removeItem(getCoordinateKey(potionItem.coordinate));
    expect(
      boardStore
        .getState()
        .itemsMap.has(getCoordinateKey(potionItem.coordinate)),
    ).toBe(false);
  });
});

describe("boardStore - pods", () => {
  it("setPods sets pods", () => {
    expect(boardStore.getState().pods.length).toBe(0);

    boardStore.getState().setPods([idlePod]);
    expect(boardStore.getState().pods.length).toBe(1);
    expect(boardStore.getState().pods[0]).toBe(idlePod);
  });

  it("activatePod actives pod at coordinate", () => {
    boardStore.getState().setPods([idlePod]);
    expect(boardStore.getState().pods[0].state).toBe(PodState.idle);

    boardStore.getState().activatePod(getCoordinateKey(idlePod.coordinate));
    expect(boardStore.getState().pods[0].state).toBe(PodState.active);
  });

  it("activatePod does nothing when no pod exists at coordinate", () => {
    boardStore.getState().setPods([idlePod]);
    const podsBefore = boardStore.getState().pods;

    boardStore.getState().activatePod("99,99");

    expect(boardStore.getState().pods).toEqual(podsBefore);
  });

  it("activatePod does not restart a disabled pod", () => {
    const spentPod = { ...disabledPod, duration: 3 };
    boardStore.getState().setPods([spentPod]);

    boardStore.getState().activatePod(getCoordinateKey(spentPod.coordinate));

    expect(boardStore.getState().pods).toEqual([spentPod]);
  });

  it("disableAllPods", () => {
    boardStore.getState().setPods([activePod]);
    expect(boardStore.getState().pods[0].state).toBe(PodState.active);

    boardStore.getState().disableAllPods();
    expect(boardStore.getState().pods[0].state).toBe(PodState.disabled);
  });

  it("tickPods reduces active pods activeTurnsRemaining", () => {
    boardStore.getState().setPods([idlePod, activePod]);
    expect(boardStore.getState().pods[1].activeTurnsRemaining).toBe(3);

    boardStore.getState().tickPods();
    boardStore.getState().tickPods();
    expect(boardStore.getState().pods[1].activeTurnsRemaining).toBe(1);

    boardStore.getState().tickPods();
    expect(boardStore.getState().pods[1].activeTurnsRemaining).toBe(0);
    expect(boardStore.getState().pods[1].state).toBe(PodState.disabled);
  });
});
