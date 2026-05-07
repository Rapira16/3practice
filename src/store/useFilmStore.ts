import { create } from "zustand";

interface FilmStore {
    search: string;
    genre: string;
    decade: string;
    sortBy: string;
    favorites: number[];
    setSearch: (value: string) => void;
    setGenre: (value: string) => void;
    setDecade: (value: string) => void;
    setSortBy: (value: string) => void;
    toggleFavorite: (id: number) => void;
    clearFilters: () => void;
}

export const useFilmStore = create<FilmStore>((set) => ({
    search: "",
    genre: "all",
    decade: "all",
    sortBy: "rating",
    favorites: [],

    setSearch: (value) => set({ search: value }),
    setGenre: (value) => set({ genre: value }),
    setDecade: (value) => set({ decade: value }),
    setSortBy: (value) => set({ sortBy: value }),

    toggleFavorite: (id) =>
        set((state) => ({
            favorites: state.favorites.includes(id)
                ? state.favorites.filter((item) => item !== id)
                : [...state.favorites, id],
        })),

    clearFilters: () =>
        set({
            search: "",
            genre: "all",
            decade: "all",
            sortBy: "rating",
        }),
}));