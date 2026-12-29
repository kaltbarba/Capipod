import { create } from "zustand";

import type { LogState } from "@types";

const useLogStore = create<LogState>((set) => ({
  logs: [],

  addLog: (log) => set((state) => ({ ...state, logs: [...state.logs, log] })),

  clearLogs: () => set({ logs: [] }),
}));

export default useLogStore;
