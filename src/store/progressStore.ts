// Learner progress — which modules' lessons and labs are complete. Persisted to
// localStorage today; when Supabase is configured, swap the persist storage for
// a Supabase-backed adapter behind this same interface (the components and App
// only depend on the actions below, not on where the data lives).

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface ModuleProgress {
  lessonComplete: boolean
  labComplete: boolean
}

interface ProgressState {
  modules: Record<string, ModuleProgress>
  markLesson: (moduleId: string) => void
  markLab: (moduleId: string) => void
  clear: () => void
}

const EMPTY: ModuleProgress = { lessonComplete: false, labComplete: false }

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      modules: {},
      markLesson: (moduleId) =>
        set((s) => ({
          modules: {
            ...s.modules,
            [moduleId]: { ...(s.modules[moduleId] ?? EMPTY), lessonComplete: true },
          },
        })),
      markLab: (moduleId) =>
        set((s) => ({
          modules: {
            ...s.modules,
            [moduleId]: { ...(s.modules[moduleId] ?? EMPTY), labComplete: true },
          },
        })),
      clear: () => set({ modules: {} }),
    }),
    { name: 'netlearn-progress' },
  ),
)
