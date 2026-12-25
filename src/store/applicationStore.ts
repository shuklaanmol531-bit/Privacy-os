import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Application, ApplicationCategory } from "@/types";

interface ApplicationState {
  // State
  applications: Application[];
  searchQuery: string;
  selectedCategory: ApplicationCategory | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setApplications: (apps: Application[]) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: ApplicationCategory | null) => void;
  getFilteredApplications: () => Application[];
  getApplicationById: (id: string) => Application | undefined;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useApplicationStore = create<ApplicationState>()(
  persist(
    (set, get) => ({
      // Initial state
      applications: [],
      searchQuery: "",
      selectedCategory: null,
      isLoading: false,
      error: null,

      // Set applications list
      setApplications: (apps: Application[]) => {
        set({ applications: apps, error: null });
      },

      // Set search query
      setSearchQuery: (query: string) => {
        set({ searchQuery: query });
      },

      // Set selected category filter
      setSelectedCategory: (category: ApplicationCategory | null) => {
        set({ selectedCategory: category });
      },

      // Get filtered applications based on search and category
      getFilteredApplications: () => {
        const { applications, searchQuery, selectedCategory } = get();

        return applications.filter((app) => {
          // Filter by category
          if (selectedCategory && app.category !== selectedCategory) {
            return false;
          }

          // Filter by search query
          if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            return (
              app.name.toLowerCase().includes(query) ||
              app.category.toLowerCase().includes(query)
            );
          }

          return true;
        });
      },

      // Get application by ID
      getApplicationById: (id: string) => {
        const { applications } = get();
        return applications.find((app) => app.id === id);
      },

      // Set loading state
      setIsLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      // Set error state
      setError: (error: string | null) => {
        set({ error });
      },

      // Clear error
      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: "application-store", // Unique name for localStorage key
      version: 1,
      migrate: (persistedState: any) => {
        // Handle migrations if schema changes
        return persistedState;
      },
    }
  )
);
