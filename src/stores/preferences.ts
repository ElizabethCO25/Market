"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

interface PreferencesState {
  districtSlug: string | null
  welcomeSeen: boolean
  sidebarOpen: boolean
  setDistrict: (slug: string) => void
  markWelcomeSeen: () => void
  toggleSidebar: () => void
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      districtSlug: null,
      welcomeSeen: false,
      sidebarOpen: true,
      setDistrict: (districtSlug) => set({ districtSlug }),
      markWelcomeSeen: () => set({ welcomeSeen: true }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
    }),
    { name: "market-preferences", version: 1, storage: createJSONStorage(() => localStorage) },
  ),
)
