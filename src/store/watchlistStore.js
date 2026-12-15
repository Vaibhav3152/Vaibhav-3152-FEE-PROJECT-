import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useWatchlistStore = create(
  persist(
    (set) => ({
      movies: [],

      toggleMovie: (movie) =>
        set((state) => {
          const isSaved = state.movies.some((m) => m.imdbID === movie.imdbID);
          return {
            movies: isSaved
              ? state.movies.filter((m) => m.imdbID !== movie.imdbID)
              : [...state.movies, movie],
          };
        }),
    }),
    { name: "nebula-watchlist" }
  )
);
