import { create } from 'zustand';
import { createLatestRequestGuard } from '@/lib/utilities/latest-request-guard';
import type { WatchlistItem } from '../models';
import { listWatchlist, removeFromWatchlist } from '../repositories';

interface WatchlistStore {
	items: WatchlistItem[];
	nextCursor: string | null;
	isLoading: boolean;
	isLoadingMore: boolean;
	hasLoaded: boolean;
	hasError: boolean;
	removingMovieIds: string[];
	loadWatchlist: () => Promise<void>;
	loadMore: () => Promise<void>;
	/** Removes the movie on the server, then from the list. */
	removeMovie: (movieId: string) => Promise<void>;
	/** Takes the movie off the list when the server has already removed it. */
	dropMovie: (movieId: string) => void;
	reset: () => void;
}

const initialState = {
	items: [] as WatchlistItem[],
	nextCursor: null as string | null,
	isLoading: false,
	isLoadingMore: false,
	hasLoaded: false,
	hasError: false,
	removingMovieIds: [] as string[],
};

export const useWatchlistStore = create<WatchlistStore>((set, get) => {
	const requestGuard = createLatestRequestGuard();

	return {
		...initialState,

		loadWatchlist: async () => {
			const requestId = requestGuard.start();
			set({ isLoading: true, hasError: false });

			try {
				const { items, nextCursor } = await listWatchlist();
				if (requestGuard.isStale(requestId)) return;

				set({ items, nextCursor, isLoading: false, hasLoaded: true });
			} catch {
				if (requestGuard.isStale(requestId)) return;

				set({ isLoading: false, hasError: true });
			}
		},

		loadMore: async () => {
			const { nextCursor, isLoading, isLoadingMore } = get();
			if (!nextCursor || isLoading || isLoadingMore) return;

			const requestId = requestGuard.start();
			set({ isLoadingMore: true, hasError: false });

			try {
				const page = await listWatchlist({ cursor: nextCursor });
				if (requestGuard.isStale(requestId)) return;

				set((state) => ({
					items: [...state.items, ...page.items],
					nextCursor: page.nextCursor,
					isLoadingMore: false,
				}));
			} catch {
				if (requestGuard.isStale(requestId)) return;

				set({ isLoadingMore: false, hasError: true });
			}
		},

		removeMovie: async (movieId) => {
			set((state) => ({
				removingMovieIds: [...state.removingMovieIds, movieId],
			}));

			try {
				await removeFromWatchlist(movieId);
				get().dropMovie(movieId);
			} finally {
				set((state) => ({
					removingMovieIds: state.removingMovieIds.filter(
						(id) => id !== movieId
					),
				}));
			}
		},

		dropMovie: (movieId) =>
			set((state) => ({
				items: state.items.filter((item) => item.movieId !== movieId),
			})),

		reset: () => {
			requestGuard.invalidate();
			set(initialState);
		},
	};
});
