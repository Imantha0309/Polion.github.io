import { create } from "zustand";

export type ViewMode = "grid" | "list";
export type StatusFilter = "all" | "draft" | "published";

interface DashboardState {
  /** Whether the mobile sidebar drawer is open. */
  sidebarOpen: boolean;
  /** Search query shared by the top navigation search and the websites list. */
  searchQuery: string;
  viewMode: ViewMode;
  statusFilter: StatusFilter;
}

interface DashboardStore extends DashboardState {
  setSidebarOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;
  setViewMode: (mode: ViewMode) => void;
  setStatusFilter: (filter: StatusFilter) => void;
}

export const useDashboardStore = create<DashboardStore>((set) => ({
  sidebarOpen: false,
  searchQuery: "",
  viewMode: "grid",
  statusFilter: "all",
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setViewMode: (mode) => set({ viewMode: mode }),
  setStatusFilter: (filter) => set({ statusFilter: filter }),
}));
