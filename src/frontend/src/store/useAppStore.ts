import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ToolType = "word" | "excel" | "powerpoint" | "pdf";

export interface AppFile {
  id: string;
  name: string;
  type: ToolType;
  content: string;
  createdAt: number;
  updatedAt: number;
}

interface AppState {
  currentTool: ToolType | null;
  currentFile: AppFile | null;
  recentFiles: AppFile[];
  isDirty: boolean;
  setCurrentTool: (tool: ToolType | null) => void;
  setCurrentFile: (file: AppFile | null) => void;
  markDirty: () => void;
  markClean: () => void;
  addRecentFile: (file: AppFile) => void;
  removeRecentFile: (id: string) => void;
  updateCurrentContent: (content: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentTool: null,
      currentFile: null,
      recentFiles: [],
      isDirty: false,

      setCurrentTool: (tool) => set({ currentTool: tool }),

      setCurrentFile: (file) => {
        set({ currentFile: file, isDirty: false });
        if (file) {
          get().addRecentFile(file);
        }
      },

      markDirty: () => set({ isDirty: true }),
      markClean: () => set({ isDirty: false }),

      addRecentFile: (file) =>
        set((state) => ({
          recentFiles: [
            file,
            ...state.recentFiles.filter((f) => f.id !== file.id),
          ].slice(0, 10),
        })),

      removeRecentFile: (id) =>
        set((state) => ({
          recentFiles: state.recentFiles.filter((f) => f.id !== id),
        })),

      updateCurrentContent: (content) =>
        set((state) => ({
          currentFile: state.currentFile
            ? { ...state.currentFile, content, updatedAt: Date.now() }
            : null,
          isDirty: true,
        })),
    }),
    {
      name: "liquidoffice-app-state",
      partialize: (state) => ({ recentFiles: state.recentFiles }),
    },
  ),
);
