import { create } from 'zustand';

export type FilterType = 'All' | 'Completed' | 'Pending';

interface TaskStore {
  filter: FilterType;
  setFilter: (filter: FilterType) => void;
  isRefreshing: boolean;
  setIsRefreshing: (isRefreshing: boolean) => void;
}

export const useTaskStore = create<TaskStore>((set) => ({
  filter: 'All',
  setFilter: (filter) => set({ filter }),
  isRefreshing: false,
  setIsRefreshing: (isRefreshing) => set({ isRefreshing }),
}));
