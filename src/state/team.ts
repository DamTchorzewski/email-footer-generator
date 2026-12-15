import { create } from "zustand";
import type { TeamCsv } from "@/lib/bulk/csv";

/** The team list read from a CSV. Kept in memory only: a reload forgets it, nothing is stored or sent. */

interface TeamState {
  fileName: string;
  csv: TeamCsv | undefined;
  setCsv: (fileName: string, csv: TeamCsv) => void;
  clear: () => void;
}

export const useTeam = create<TeamState>()((set) => ({
  fileName: "",
  csv: undefined,
  setCsv: (fileName, csv) => set({ fileName, csv }),
  clear: () => set({ fileName: "", csv: undefined }),
}));
