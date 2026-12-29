import { create } from "zustand";
import { PodState } from "@types";
import type { Pod, Building, GameItem } from "@types";
import type { Coordinate, CoordinateKey } from "@types";

import { getCoordinateKey } from "@utils";
import { BOARD_SIZE, SHELTER_COORDINATE } from "@/constants";

interface BoardState {
  size: number;

  pods: Pod[];
  setPods: (pods: Pod[]) => void;

  buildings: Building[];
  buildingsMap: Map<CoordinateKey, Building>;
  setBuildings: (buildings: Building[]) => void;

  shelterCoordinate: Coordinate;
  setShelterCoordinate: ({ coordinate }: { coordinate: Coordinate }) => void;

  itemsMap: Map<CoordinateKey, GameItem>;
  setItems: (items: GameItem[]) => void;
  removeItem: (key: CoordinateKey) => void;
  activatePod: (key: CoordinateKey) => void;
  tickPods: () => void;
  disableAllPods: () => void;
}

const useBoardStore = create<BoardState>((set) => ({
  size: BOARD_SIZE,
  pods: [],
  setPods: (pods) => set({ pods }),

  buildings: [],
  buildingsMap: new Map(),
  setBuildings: (buildings) => {
    const buildingsMap = new Map<CoordinateKey, Building>();
    buildings.forEach((building) =>
      building.coordinates.forEach((c) =>
        buildingsMap.set(getCoordinateKey(c), building),
      ),
    );
    set({ buildings, buildingsMap });
  },

  shelterCoordinate: SHELTER_COORDINATE,
  setShelterCoordinate: ({ coordinate }) => {
    set({ shelterCoordinate: coordinate });
  },

  itemsMap: new Map(),
  setItems: (items) => {
    const itemsMap = new Map<CoordinateKey, GameItem>(
      items.map((item) => [getCoordinateKey(item.coordinate), item]),
    );
    set({ itemsMap });
  },
  removeItem: (coordinateKey) => {
    set((state) => {
      const itemsMap = new Map(state.itemsMap);
      itemsMap.delete(coordinateKey);
      return { itemsMap };
    });
  },
  activatePod: (coordinateKey) => {
    set((state) => ({
      pods: state.pods.map((pod) =>
        getCoordinateKey(pod.coordinate) === coordinateKey &&
        pod.state !== PodState.disabled
          ? {
              ...pod,
              state: PodState.active,
              activeTurnsRemaining: pod.duration,
            }
          : pod,
      ),
    }));
  },
  disableAllPods: () => {
    set((state) => {
      const pods = state.pods.map((pod) => ({
        ...pod,
        state: PodState.disabled,
        activeTurnsRemaining: 0,
        duration: 0,
      }));

      return { pods };
    });
  },
  tickPods: () => {
    set((state) => {
      const pods = state.pods.map((pod) => {
        if (pod.state !== PodState.active) return pod;
        const activeTurnsRemaining = pod.activeTurnsRemaining - 1;
        return {
          ...pod,
          activeTurnsRemaining,
          state:
            activeTurnsRemaining <= 0 ? PodState.disabled : PodState.active,
        };
      });
      return { pods };
    });
  },
}));

export default useBoardStore;
